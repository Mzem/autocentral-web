import { parsePhotoPath, photoSrcSet } from '../../app/_lib/photo'
import { expect } from '../test-utils'

const BUCKET = 'https://storage.googleapis.com/tuniautos-com.appspot.com'

describe('photoSrcSet', () => {
  it('offers light versions of the photos of our bucket', () => {
    const srcSet = photoSrcSet(`${BUCKET}/car-posts/TAYARA-1/0.jpg`)
    expect(srcSet).to.contain(
      '/photo/640/car-posts/TAYARA-1/0.jpg.webp 640w, /photo/960/'
    )
  })

  it('leaves the other photos as they are', () => {
    for (const src of [
      undefined,
      'https://www.tayara.tn/a/b/c.jpg',
      `${BUCKET}/car-posts/A/photo (1).jpg`,
      `${BUCKET}/car-posts/A/0.jpg?x=1`
    ])
      expect(photoSrcSet(src)).to.equal(undefined)
  })
})

describe('parsePhotoPath', () => {
  it('reads back an address made by photoSrcSet', () => {
    expect(
      parsePhotoPath(['640', 'car-posts', 'TAYARA-1', '0.jpg.webp'])
    ).to.deep.equal({
      width: 640,
      source: `${BUCKET}/car-posts/TAYARA-1/0.jpg`
    })
  })

  it('refuses anything else', () => {
    for (const path of [
      ['641', 'car-posts', 'A', '0.jpg.webp'],
      ['640', 'car-posts', 'A', '0.jpg'],
      ['640', 'car-posts', '0.jpg.webp'],
      ['640', '..', 'autre-bucket', '0.jpg.webp'],
      ['640', 'car-posts', '..', '0.jpg.webp'],
      ['640', 'car-posts', '..', '..', 'x', '0.jpg.webp'],
      ['640', 'https:', '', 'evil.com', '0.jpg.webp']
    ])
      expect(parsePhotoPath(path), path.join('/')).to.equal(undefined)
  })
})
