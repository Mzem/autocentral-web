import { arabicLabel } from '../../app/_lib/arabic'
import { Fuel, fuelLabel } from '../../app/types'
import { expect } from '../test-utils'

describe('arabicLabel', () => {
  it('replaces the labels that are badly translated alone', () => {
    expect(arabicLabel('Neuf')).to.equal('جديد')
    expect(arabicLabel(fuelLabel(Fuel.ESSENCE))).to.equal('بنزين')
    expect(arabicLabel(fuelLabel(Fuel.ESSENCE_HYBRIDE))).to.equal('هجين بنزين')
  })

  it('leaves the others to the browser', () => {
    expect(arabicLabel('Diesel')).to.equal(undefined)
    expect(arabicLabel('constructor')).to.equal(undefined)
  })
})
