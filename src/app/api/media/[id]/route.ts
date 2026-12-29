import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const asset = await db.mediaAsset.findUnique({ where: { id } })
  if (!asset) return new NextResponse('Not found', { status: 404 })

  const match = asset.data.match(/^data:(.+);base64,([\s\S]+)$/)
  if (!match) return new NextResponse('Invalid media', { status: 500 })

  const bytes = Buffer.from(match[2], 'base64')
  return new NextResponse(bytes, {
    headers: {
      'Content-Type': match[1],
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      ...(match[1] === 'image/svg+xml' ? { 'Content-Security-Policy': 'sandbox' } : {}),
    },
  })
}
