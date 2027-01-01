import type { GuideModelDetail } from '../../api/services/car-guides.service'
import {
  cheapestFuel,
  engineFacts,
  guideAdvice,
  guideTexts,
  isRecentModel,
  priceRange
} from '../../app/_lib/guide'
import { expect } from '../test-utils'

describe('buying guide of a model', () => {
  const sheet = (id: string, verdict: string) => ({ id, name: id, verdict })
  const guide = {
    make: { id: 'renault', name: 'Renault' },
    slug: 'clio',
    name: 'Clio',
    reliability: [
      sheet('tce', 'eviter'),
      sheet('sce', 'fiable'),
      sheet('dci', 'correct'),
      sheet('rare', 'eviter')
    ],
    commonEngines: [
      { fuel: 'Essence', cylinder: '1.2', nbPosts: 9, sheetIds: ['tce'] },
      { fuel: 'Essence', cylinder: '1.0', nbPosts: 8, sheetIds: ['sce'] },
      { fuel: 'Diesel', cylinder: '1.5', nbPosts: 7, sheetIds: ['dci'] }
    ],
    generations: [{ fromYear: 2025 }, { fromYear: 2001 }],
    taxes: [],
    consumptions: [],
    newModels: [{ name: 'Clio', isAvailable: true, minPrice: 66950 }]
  } as unknown as GuideModelDetail

  it('advises only among the engines for sale', () => {
    expect(guideAdvice(guide)).to.deep.equal({ good: ['sce'], bad: ['tce'] })
  })

  it('falls back on the correct engines without a reliable one', () => {
    const reliability = guide.reliability.filter((s) => s.id !== 'sce')
    expect(guideAdvice({ ...guide, reliability }).good).to.deep.equal(['dci'])
  })

  it('is recent only when its first generation is', () => {
    const fromYear = new Date().getFullYear() - 1
    expect(isRecentModel(guide)).to.equal(false)
    expect(
      isRecentModel({ ...guide, generations: [{ fromYear, engines: [] }] })
    ).to.equal(true)
  })

  it('writes the prices', () => {
    expect(priceRange([])).to.equal(undefined)
    expect(priceRange([32.5])).to.equal('32,5\u00a0DT')
    expect(priceRange([1400, 180])).to.equal('180 à 1400\u00a0DT')
  })

  it('gives the figures of an engine, and only the known ones', () => {
    const engine = {
      fuel: 'Essence',
      cylinder: '1.6',
      nbPosts: 14,
      sheetIds: []
    }
    expect(
      engineFacts({ ...engine, cv: 7, tax: 130, liters: 5.8, cost: 15 })
    ).to.deep.equal([
      { label: 'Puissance', value: '7 CV', note: 'fiscaux' },
      { label: 'Vignette', value: '130\u00a0DT', note: 'par an' },
      {
        label: 'Carburant',
        value: '5,8 L = 15 DT',
        note: 'pour 100 km, environ'
      }
    ])
    expect(engineFacts(engine)).to.deep.equal([])
  })

  it('takes the cheapest fuel from the ads when it is not sold new', () => {
    expect(cheapestFuel(guide)).to.equal(undefined)
    const commonEngines = [
      { fuel: 'Essence', nbPosts: 9, sheetIds: [], cost: 15 },
      { fuel: 'Diesel', nbPosts: 7, sheetIds: [], cost: 9 }
    ]
    expect(cheapestFuel({ ...guide, commonEngines })).to.equal(9)
    const consumptions = [{ fuel: 'Essence', liters: 5, cost: 13 }]
    expect(cheapestFuel({ ...guide, commonEngines, consumptions })).to.equal(13)
  })

  it('announces what the page holds', () => {
    const { title, description } = guideTexts(guide)
    expect(title).to.contain('Renault Clio : fiabilité')
    expect(description).to.contain('prix neuf dès')
  })
})
