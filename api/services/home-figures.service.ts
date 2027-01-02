import { apiGet } from '../apiClient'

/** Figures of the site, for the strip of the home. */
export interface HomeFigures {
  ads: number
  adsOfTheWeek: number
  topModel?: { name: string; count: number }
  /** Of every ad over the last 30 days. */
  views: number
  contacts: number
  engines: number
  newModels: number
}

/** undefined when the API does not answer: the home does without them. */
export async function getHomeFigures(
  cacheInSeconds: number
): Promise<HomeFigures | undefined> {
  try {
    const { content } = await apiGet<HomeFigures>(
      'home-figures',
      cacheInSeconds
    )
    return content
  } catch {
    return undefined
  }
}
