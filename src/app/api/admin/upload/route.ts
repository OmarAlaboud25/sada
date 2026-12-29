import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdminMutation } from '@/lib/server-auth'
import {
  ADMIN_UPLOAD_RATE_LIMIT,
  checkRateLimit,
} from '@/lib/rate-limit'
import { rateLimitResponse } from '@/lib/api-response'
import { readFormDataBody } from '@/lib/request-body'
import { auditAdminMutation } from '@/lib/security-audit'
import sharp from 'sharp'

let uploadInProgress = false

export async function POST(request: NextRequest) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth

  const limit = await checkRateLimit(
    `admin:${auth.sub ?? 'admin'}`,
    ADMIN_UPLOAD_RATE_LIMIT,
    'admin-upload'
  )
  if (!limit.allowed) return rateLimitResponse(limit.resetMs)

  if (uploadInProgress) return rateLimitResponse(30_000)

  uploadInProgress = true
  try {
    return await processUpload(request)
  } finally {
    uploadInProgress = false
  }
}

async function processUpload(request: NextRequest) {
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > 41 * 1024 * 1024) {
    return NextResponse.json({ success: false, error: 'حجم الطلب يتجاوز الحد المسموح' }, { status: 413 })
  }

  let form: FormData
  try {
    const result = await readFormDataBody(request, 41 * 1024 * 1024)
    if (!result.ok) return result.response
    form = result.value
  } catch {
    return NextResponse.json({ success: false, error: 'طلب الرفع غير صالح' }, { status: 400 })
  }
  const file = form.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: 'اختر ملفاً صحيحاً' }, { status: 400 })
  }

  const allowed = /^image\/(jpeg|png|webp|gif)$/u.test(file.type) || /^video\/(mp4|webm)$/u.test(file.type)
  if (!allowed) {
    return NextResponse.json({ success: false, error: 'نوع الملف غير مدعوم' }, { status: 400 })
  }

  const maxSize = file.type.startsWith('image/') ? 8 * 1024 * 1024 : 40 * 1024 * 1024
  if (file.size > maxSize) {
    return NextResponse.json({ success: false, error: 'حجم الملف يتجاوز الحد المسموح' }, { status: 400 })
  }

  const bytes = Buffer.from(await file.arrayBuffer())
  const signatureValid =
    (file.type === 'image/jpeg' && bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
    (file.type === 'image/png' && bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (file.type === 'image/gif' && bytes.length >= 6 && (bytes.subarray(0, 6).toString('ascii').match(/^GIF8[79]a$/))) ||
    (file.type === 'image/webp' && bytes.length >= 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') ||
    (file.type === 'video/mp4' && bytes.length >= 12 && bytes.subarray(4, 8).toString('ascii') === 'ftyp') ||
    (file.type === 'video/webm' && bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])))

  if (
    !signatureValid ||
    (file.type.startsWith('image/') && !(await isDecodableImage(bytes, file.type)))
  ) {
    return NextResponse.json({ success: false, error: 'محتوى الملف لا يتطابق مع نوعه المعلن' }, { status: 400 })
  }

  const data = `data:${file.type};base64,${bytes.toString('base64')}`
  const asset = await db.mediaAsset.create({
    data: { name: file.name.slice(0, 255), mimeType: file.type, data },
  })
  auditAdminMutation('upload', 'media')

  return NextResponse.json({ success: true, url: `/api/media/${asset.id}`, assetId: asset.id })
}

async function isDecodableImage(bytes: Buffer, mimeType: string): Promise<boolean> {
  const expectedFormat = {
    'image/jpeg': 'jpeg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
  }[mimeType]
  if (!expectedFormat) return false

  const options = { failOn: 'error' as const, limitInputPixels: 25_000_000 }

  try {
    const metadata = await sharp(bytes, options).metadata()
    if (
      metadata.format !== expectedFormat ||
      !metadata.width ||
      !metadata.height ||
      metadata.width * metadata.height > options.limitInputPixels
    ) {
      return false
    }

    await sharp(bytes, options).resize({ width: 1, height: 1, fit: 'inside' }).toBuffer()
    return true
  } catch {
    return false
  }
}
