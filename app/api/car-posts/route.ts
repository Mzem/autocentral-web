import { NextRequest } from 'next/server'
import { getCarPosts } from '../../../api/services/car-posts.service'
import { fromQueryParamsToGetCarPostsFilters } from '../../helpers'

export async function GET(req: NextRequest) {
  const filters = fromQueryParamsToGetCarPostsFilters(
    undefined,
    req.nextUrl.searchParams
  )
  // No cache: filter/search results must reflect the latest data immediately.
  // The key of the site admin lifts the age limit of the listings.
  const authKey = req.headers.get('x-auth-key') ?? undefined
  const posts = await getCarPosts({ ...filters, authKey }, 0)
  return Response.json(posts)
}
