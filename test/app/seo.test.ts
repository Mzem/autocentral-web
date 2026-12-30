import type { CarPost } from '../../api/services/car-posts.service'
import { carJsonLd } from '../../app/_lib/car-json-ld'
import { buildSitemap } from '../../app/_lib/sitemap'
import { expect } from '../test-utils'

describe('buildSitemap', () => {
  const xml = buildSitemap({
    posts: [{ id: 'TAYARA-1&2', date: '2026-12-30' }],
    merchantIds: ['kamel-auto', 'testeur'],
    newModels: [
      { makeId: 'kia', slug: 'picanto' },
      { makeId: 'kia', slug: 'rio' }
    ]
  })

  it('lists the fixed pages, new cars, sellers and ads', () => {
    expect(xml).to.contain('<loc>https://autocentral.tn/annonces</loc>')
    expect(xml).to.contain('<loc>https://autocentral.tn/neuf/kia/rio</loc>')
    expect(xml).to.contain('<loc>https://autocentral.tn/kamel-auto</loc>')
    expect(xml).to.contain(
      '<loc>https://autocentral.tn/annonces/TAYARA-1%262</loc><lastmod>2026-12-30</lastmod>'
    )
  })

  it('lists each make once and leaves the test accounts out', () => {
    expect(xml.split('/neuf/kia</loc>')).to.have.length(2)
    expect(xml).not.to.contain('testeur')
  })
})

describe('carJsonLd', () => {
  const post = {
    id: 'A-1',
    make: 'Kia',
    price: 23500,
    km: 0,
    images: ['https://x/a.jpg'],
    merchant: { id: 'm', name: 'Une Personne', isShop: false }
  } as unknown as CarPost

  it('gives the price and mileage, without naming a private seller', () => {
    const json = carJsonLd(post, 'Kia', 'desc')
    const car = JSON.parse(json)
    expect(car.offers.price).to.equal(23500)
    expect(car.offers.priceCurrency).to.equal('TND')
    expect(car.mileageFromOdometer.value).to.equal(0)
    expect(json).not.to.contain('Une Personne')
  })

  it('has no offer without a price', () => {
    const car = JSON.parse(carJsonLd({ ...post, price: undefined }, 'K', 'd'))
    expect(car).not.to.have.property('offers')
  })

  it('cannot be closed by the text of an ad', () => {
    expect(carJsonLd(post, '</script><b>', 'd')).not.to.contain('</script>')
  })
})
