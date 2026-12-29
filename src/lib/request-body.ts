import 'server-only'
import { NextResponse } from 'next/server'

export type BoundedBodyResult<T> =
  | { ok: true; value: T }
  | { ok: false; response: NextResponse }

function rejection(status: 400 | 413 | 415, error: string): BoundedBodyResult<never> {
  return {
    ok: false,
    response: NextResponse.json({ success: false, error }, { status }),
  }
}

function declaredBodyIsTooLarge(request: Request, maxBytes: number): boolean {
  const contentLength = request.headers.get('content-length')
  if (contentLength === null) return false
  if (!/^\d+$/u.test(contentLength)) return true
  return Number(contentLength) > maxBytes
}

async function readBoundedBody(
  request: Request,
  maxBytes: number
): Promise<BoundedBodyResult<Uint8Array>> {
  if (declaredBodyIsTooLarge(request, maxBytes)) {
    return rejection(413, 'Request body exceeds the allowed size.')
  }

  if (!request.body) return rejection(400, 'Request body is required.')

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let totalBytes = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      totalBytes += value.byteLength
      if (totalBytes > maxBytes) {
        await reader.cancel()
        return rejection(413, 'Request body exceeds the allowed size.')
      }

      chunks.push(value)
    }
  } catch {
    return rejection(400, 'Request body could not be read.')
  } finally {
    reader.releaseLock()
  }

  const body = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }

  return { ok: true, value: body }
}

export async function readRawBody(
  request: Request,
  maxBytes: number
): Promise<BoundedBodyResult<ArrayBuffer>> {
  const body = await readBoundedBody(request, maxBytes)
  if (!body.ok) return body

  const boundedBuffer = new ArrayBuffer(body.value.byteLength)
  new Uint8Array(boundedBuffer).set(body.value)
  return { ok: true, value: boundedBuffer }
}

export async function readJsonBody(
  request: Request,
  maxBytes: number
): Promise<BoundedBodyResult<unknown>> {
  const contentType = request.headers.get('content-type')?.toLowerCase() ?? ''
  if (!contentType.includes('application/json')) {
    return rejection(415, 'Content-Type must be application/json.')
  }

  const body = await readBoundedBody(request, maxBytes)
  if (!body.ok) return body

  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(body.value)
    return { ok: true, value: JSON.parse(text) as unknown }
  } catch {
    return rejection(400, 'Request body is not valid JSON.')
  }
}

export async function readFormDataBody(
  request: Request,
  maxBytes: number
): Promise<BoundedBodyResult<FormData>> {
  const contentType = request.headers.get('content-type') ?? ''
  if (!/^multipart\/form-data\s*;/iu.test(contentType)) {
    return rejection(415, 'Content-Type must be multipart/form-data.')
  }

  const body = await readBoundedBody(request, maxBytes)
  if (!body.ok) return body

  try {
    const formBody = new ArrayBuffer(body.value.byteLength)
    new Uint8Array(formBody).set(body.value)
    const parsed = await new Response(formBody, {
      headers: { 'Content-Type': contentType },
    }).formData()
    return { ok: true, value: parsed }
  } catch {
    return rejection(400, 'Multipart request is invalid.')
  }
}
