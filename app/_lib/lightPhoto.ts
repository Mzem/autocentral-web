const MAX_SIDE_PX = 1600
const QUALITY = 0.8

/**
 * The photo of a phone (3 to 12 MB) as a JPEG of about 300 KB, before it is
 * sent: quick even on 3G. Redrawing it also drops what the file hides, such as
 * the place where it was taken. Throws when the browser can't read the file.
 */
export async function lightPhoto(file: File): Promise<File> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const ratio = Math.min(
      1,
      MAX_SIDE_PX / Math.max(image.naturalWidth, image.naturalHeight)
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * ratio)
    canvas.height = Math.round(image.naturalHeight * ratio)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('no canvas')
    // A transparent PNG would turn black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', QUALITY)
    )
    if (!blob) throw new Error('not encoded')
    return new File([blob], 'photo.jpg', { type: 'image/jpeg' })
  } finally {
    URL.revokeObjectURL(url)
  }
}
