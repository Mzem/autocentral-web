import { isSearch } from '../../api/services/car-posts.service'
import { fromQueryParamsToGetCarPostsFilters } from '../../app/helpers'
import { expect } from '../test-utils'

describe('isSearch', () => {
  const from = (params: Record<string, string>): boolean =>
    isSearch(fromQueryParamsToGetCarPostsFilters(params))

  it('is false for the default feed, whatever its page or seller', () => {
    expect(from({})).to.equal(false)
    expect(from({ page: '3' })).to.equal(false)
    expect(from({ merchantId: 'best-auto', q: '' })).to.equal(false)
  })

  it('is true as soon as there is a text or a filter', () => {
    expect(from({ q: 'golf' })).to.equal(true)
    expect(from({ maxPrice: '40000' })).to.equal(true)
    expect(from({ isShop: 'false' })).to.equal(true)
  })
})
