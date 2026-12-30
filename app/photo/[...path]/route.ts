import sharp from 'sharp'
import { parsePhotoPath } from '../../_lib/photo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TIMEOUT_MS = 8000
const MAX_BYTES = 15 * 1024 * 1024
const MAX_PIXELS = 50_000_000
const QUALITY = 74

// Conversions share the small container with the pages: few at a time, and no
// memory kept between two of them.
const MAX_RUNNING = 2
const MAX_WAITING = 30
sharp.cache(false)
sharp.concurrency(1)

let running = 0
const waiting: (() => void)[] = []

async function withSlot<T>(work: () => Promise<T>): Promise<T> {
  if (running < MAX_RUNNING) running++
  else {
    if (waiting.length >= MAX_WAITING) throw new Error('Too many conversions')
    // The slot is handed over as is: `running` does not change.
    await new Promise<void>((resolve) => waiting.push(resolve))
  }
  try {
    return await work()
  } finally {
    const next = waiting.shift()
    if (next) next()
    else running--
  }
}

/** Lighter WebP version of a photo of our bucket, at the requested width. */
export async function GET(
  _req: Request,
  { params }: { params: { path: string[] } }
) {
  const photo = parsePhotoPath(params.path)
  if (!photo) return new Response('Not found', { status: 404 })

  try {
    const image = await withSlot(async () => {
      const response = await fetch(photo.source, {
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS)
      })
      if (response.status === 404 || response.status === 403) return undefined
      if (!response.ok) throw new Error(`Storage answered ${response.status}`)
      if (Number(response.headers.get('content-length')) > MAX_BYTES)
        throw new Error('Photo too heavy')
      return sharp(Buffer.from(await response.arrayBuffer()), {
        limitInputPixels: MAX_PIXELS
      })
        .rotate() // applies the orientation noted by the phone
        .resize({ width: photo.width, withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toBuffer()
    })
    if (!image)
      return new Response('Not found', {
        status: 404,
        headers: { 'Cache-Control': 'public, max-age=300' }
      })
    return new Response(image, {
      headers: {
        'Content-Type': 'image/webp',
        // A day in the browser, a week at Cloudflare: a photo can be replaced
        // under the same name when the ad is updated.
        'Cache-Control': 'public, max-age=86400, s-maxage=604800'
      }
    })
  } catch (e) {
    console.error(`Photo not converted: ${(e as Error).message}`)
    // The visitor still gets the photo, only heavier.
    return new Response(null, {
      status: 302,
      headers: { Location: photo.source, 'Cache-Control': 'no-store' }
    })
  }
}
