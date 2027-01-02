import { withMissingModels } from '../../app/_lib/carCatalog'
import { expect } from '../test-utils'

const names = (makeId: string, models: string[]) =>
  withMissingModels(
    makeId,
    models.map((modelName) => ({ modelName, modelYears: [] }))
  ).map(({ modelName }) => modelName)

describe('withMissingModels', () => {
  it('adds the common models without a technical sheet, in order', () => {
    expect(names('haval', [])).to.deep.equal(['H2', 'H6', 'Jolion'])
    expect(names('ford', ['Kuga', 'B-Max'])).to.deep.equal([
      'B-Max',
      'Escort',
      'Kuga'
    ])
  })

  it('does not repeat a model the catalogue has', () => {
    expect(names('ford', ['ESCORT'])).to.deep.equal(['ESCORT'])
  })

  it('leaves the other makes as they are', () => {
    expect(names('kia', ['Rio'])).to.deep.equal(['Rio'])
  })
})
