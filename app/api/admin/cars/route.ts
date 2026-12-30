import { NextRequest } from 'next/server'
import {
  CarPostListItem,
  getCarPosts
} from '../../../../api/services/car-posts.service'

// The API returns up to 150 listings per page for one merchant.
const MAX_PAGES = 10

async function getAllPosts(
  authKey: string,
  merchantId: string,
  onlyDeleted: boolean
): Promise<CarPostListItem[]> {
  const out: CarPostListItem[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const posts = await getCarPosts(
      onlyDeleted
        ? { page, onlyDeleted, authKey, merchantId }
        : { page, includeHidden: true, authKey, merchantId },
      0
    )
    // The API falls back to the key's own merchant for one it doesn't manage.
    const own = posts.filter((p) => p.merchant?.id === merchantId)
    if (own.length === 0) break
    out.push(...own)
  }
  return out
}

// Admin-only: returns the merchant's listings INCLUDING hidden ones. The API
// re-validates the key and scopes results to the merchants it manages.
// Optional `merchantIds`: every listing of those merchants (seller pages)
// instead of the key's own merchant. With `onlyDeleted`, their ads that are no
// longer online instead.
export async function POST(req: NextRequest) {
  const { authKey, merchantIds, onlyDeleted } = await req.json()
  if (!authKey) return Response.json([], { status: 200 })
  // No cache: the admin view must reflect edits (sold / hidden…) immediately,
  // not a 60s-stale list.
  try {
    if (Array.isArray(merchantIds) && merchantIds.length > 0) {
      const lists = await Promise.all(
        merchantIds
          .filter((id): id is string => typeof id === 'string')
          .map((id) =>
            getAllPosts(authKey, id, onlyDeleted === true).catch(
              () => [] as CarPostListItem[]
            )
          )
      )
      return Response.json(lists.flat())
    }
    const posts = await getCarPosts(
      { page: 1, includeHidden: true, authKey },
      0
    )
    return Response.json(posts)
  } catch {
    return Response.json([], { status: 200 })
  }
}
