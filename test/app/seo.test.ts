import type { CarPost } from '../../api/services/car-posts.service'
import type { OccasionPage } from '../../api/services/occasion.service'
import { carJsonLd } from '../../app/_lib/car-json-ld'
import { occasionBreadcrumb, occasionTexts } from '../../app/_lib/occasion'
import { buildSitemap } from '../../app/_lib/sitemap'
import { expect } from '../test-utils'

describe('buildSitemap', () => {
  const xml = buildSitemap({
    posts: [{ id: 'TAYARA-1&2', date: '2026-12-30' }],
    merchantIds: ['kamel-auto', 'testeur'],
    newModels: [
      { makeId: 'kia', slug: 'picanto' },
      { makeId: 'kia', slug: 'rio' }
    ],
    occasionPages: [{ path: 'kia/rio/tunis', date: '2026-12-29' }],
    guidePaths: ['kia', 'kia/rio']
  })

  it('lists the fixed pages, new cars, sellers and ads', () => {
    expect(xml).to.contain('<loc>https://autocentral.tn/annonces</loc>')
    expect(xml).to.contain('<loc>https://autocentral.tn/neuf/kia/rio</loc>')
    expect(xml).to.contain('<loc>https://autocentral.tn/kamel-auto</loc>')
    expect(xml).to.contain(
      '<loc>https://autocentral.tn/annonces/TAYARA-1%262</loc><lastmod>2026-12-30</lastmod>'
    )
  })

  it('lists the used cars pages', () => {
    expect(xml).to.contain(
      '<loc>https://autocentral.tn/occasion/kia/rio/tunis</loc><lastmod>2026-12-29</lastmod>'
    )
  })

  it('lists the buying guides', () => {
    expect(xml).to.contain(
      '<loc>https://autocentral.tn/fiche-technique/kia/rio</loc>'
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

describe('occasionTexts', () => {
  const page = (fields: Partial<OccasionPage>): OccasionPage => ({
    path: 'kia/rio',
    isIndexable: true,
    count: 412,
    pageCount: 21,
    pricedCount: 300,
    years: [],
    makes: [],
    models: [],
    regions: [],
    posts: [],
    ...fields
  })
  const make = { id: 'kia', name: 'Kia' }
  const model = { id: 'rio', name: 'Rio' }
  const kef = { id: 'le-kef', name: 'Le Kef' }

  it('names the cars and the region', () => {
    const national = occasionTexts(page({ make, model }))
    expect(national.h1).to.equal("Kia Rio d'occasion en Tunisie")
    expect(national.title).to.equal(
      'Kia Rio occasion Tunisie : prix et annonces | Autocentral'
    )
    const region = occasionTexts(page({ region: kef, path: 'le-kef' }), 2)
    expect(region.h1).to.equal("Voitures d'occasion au Kef - page 2")
    expect(region.title).to.equal(
      "Voiture d'occasion au Kef : prix et annonces - page 2 | Autocentral"
    )
  })

  it('gives the prices only when they are known', () => {
    expect(occasionTexts(page({ make })).summary).not.to.contain('Prix')
    expect(
      occasionTexts(
        page({ make, medianPrice: 42049, lowPrice: 35000, highPrice: 50000 })
      ).summary
    ).to.contain('Prix médian : 42\u00a0000\u00a0DT, la moitié')
  })

  it('leads from the widest page to this one', () => {
    expect(
      occasionBreadcrumb({ make, model, region: kef, path: 'kia/rio/le-kef' })
    ).to.deep.equal([
      { name: 'Occasion', path: '' },
      { name: 'Kia', path: 'kia' },
      { name: 'Rio', path: 'kia/rio' },
      { name: 'Le Kef', path: 'kia/rio/le-kef' }
    ])
  })
})
