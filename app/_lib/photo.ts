/**
 * Light versions of the photos kept in our storage bucket, made on demand by
 * `/photo/<width>/<file>.webp` (app/photo). The address ends with an image
 * extension on purpose: that is what makes Cloudflare keep a copy.
 */
const BUCKET_URL = 'https://storage.googleapis.com/tuniautos-com.appspot.com/'
const FILE = /^[\w-]+\/[\w.-]+\/[\w.-]+$/

export const PHOTO_WIDTHS = [480, 640, 960, 1280]

/** `srcset` of a photo, or undefined when it is not in our bucket. */
export function photoSrcSet(src: string | undefined): string | undefined {
  if (!src?.startsWith(BUCKET_URL)) return undefined
  const file = src.slice(BUCKET_URL.length)
  if (!FILE.test(file)) return undefined
  return PHOTO_WIDTHS.map(
    (width) => `/photo/${width}/${file}.webp ${width}w`
  ).join(', ')
}

/** What a `/photo/…` address stands for; undefined when it is not valid. */
export function parsePhotoPath(
  path: string[]
): { width: number; source: string } | undefined {
  const width = PHOTO_WIDTHS.find((w) => String(w) === path[0])
  const file = path.slice(1).join('/')
  if (!width || !file.endsWith('.webp')) return undefined
  const original = file.slice(0, -'.webp'.length)
  // "." and ".." would lead out of the bucket.
  if (!FILE.test(original) || /(^|\/)\.+(\/|$)/.test(original)) return undefined
  return { width, source: BUCKET_URL + original }
}
