import {
  CarPostListItem,
  generateCarPostsQueryParams,
  getCarPosts
} from '../../api/services/car-posts.service'
import CarPostsFeed from '../_components/car-posts/CarPosts'
import { fromQueryParamsToGetCarPostsFilters } from '../helpers'

export type SearchParams = { [key: string]: string | string[] | undefined }

/** Query string of the feed without any criterion. */
const DEFAULT_FEED = generateCarPostsQueryParams({ page: 1 })

/** Last default feed received, shown when the API fails (kept in memory). */
let lastDefaultFeed: CarPostListItem[] = []

/**
 * The listings search engine (`/annonces`), shared by both sites: the route
 * file of each site only adds its own metadata. Search + results depend on the
 * query string, so the routes using it render per request (`force-dynamic`).
 */
export default async function AnnoncesSearch({
  searchParams
}: {
  searchParams: SearchParams
}) {
  const filters = fromQueryParamsToGetCarPostsFilters(searchParams)

  const isDefaultFeed = generateCarPostsQueryParams(filters) === DEFAULT_FEED

  let initialPosts: CarPostListItem[] = []
  let loadFailed = false
  try {
    initialPosts = await getCarPosts(filters, 0)
    // Nothing in the last 4 months for this text search: widen to every
    // listing (the feed then keeps paging with the widened window).
    if (initialPosts.length === 0 && filters.q?.trim() && !filters.broaden) {
      filters.broaden = true
      initialPosts = await getCarPosts(filters, 0)
    }
    if (isDefaultFeed && initialPosts.length > 0) lastDefaultFeed = initialPosts
  } catch {
    // API down or too slow: never pretend that there is no listing.
    initialPosts = isDefaultFeed ? lastDefaultFeed : []
    loadFailed = initialPosts.length === 0
  }

  return (
    <div className='min-h-screen w-full bg-white text-ink-950 pb-10'>
      {/* Black strip under the fixed (translucent) header; the white search
          band (full width) follows directly. */}
      <div className='h-14 bg-black lg:h-16' />
      <h1 className='mx-auto w-[92%] pt-3 text-lg font-extrabold leading-tight tracking-tight lg:pt-4 lg:text-2xl xl:max-w-6xl'>
        Voitures d&apos;occasion en Tunisie
      </h1>
      <CarPostsFeed
        initialPosts={initialPosts}
        initialFilters={filters}
        loadFailed={loadFailed}
      />
    </div>
  )
}
