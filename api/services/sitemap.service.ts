import { apiGet } from '../apiClient'

/** Pages of the database worth indexing (see the API's sitemap query). */
export interface SitemapData {
  /** Ads on sale published lately, with their publication day. */
  posts: { id: string; date: string }[]
  /** Professional sellers with ads on sale. */
  merchantIds: string[]
  newModels: { makeId: string; slug: string }[]
  /** Buying guides: "renault", "renault/clio". Absent from an older API. */
  guidePaths?: string[]
  /** Used cars by make, model and region, with the day of their latest ad. */
  occasionPages: { path: string; date: string }[]
}

export async function getSitemapData(
  cacheInSeconds: number
): Promise<SitemapData> {
  try {
    const { content } = await apiGet<SitemapData>('sitemap', cacheInSeconds)
    return content
  } catch (e) {
    console.error('GET sitemap error')
    throw e
  }
}
