import { apiGet, apiPatch, SELLERS_TAG } from 'api/apiClient'
import { ApiError } from '../httpClient'
import type { CarPostListItem } from './car-posts.service'
import { withTcContact, withTcMerchantContact } from './tc-contact'

export interface MerchantListItem {
  id: string
  name: string
  avatar?: string
  isShop: boolean
  /** The seller connected its Facebook Page: the admin manages its listings. */
  isConnected?: boolean
  phone?: string
}

export interface Merchant {
  id: string
  name: string
  isShop: boolean
  categories: string[]
  avatar?: string
  description?: string
  phone?: string
  phones?: string[]
  insta?: string
  fb?: string
  website?: string
  address?: string
  gmapsLink?: string
  regionName?: string
  regionDetail?: string
  urlTayara?: string
  urlAutomobiletn?: string
  count: number
  /** The seller connected its Facebook Page ("vendeur partenaire"). */
  isConnected?: boolean
  /** Starred by the admin: own section on the home. */
  isStarred?: boolean
  /** First photo of its latest cars on sale. */
  photos?: string[]
  /** Makes on sale, most frequent first. */
  makes?: string[]
}

/** Section of the home: a starred seller and its latest listings. */
export interface StarredMerchant {
  merchant: Merchant
  posts: CarPostListItem[]
}

/** Sellers who connected their Facebook Page ("vendeurs partenaires"). */
export async function getConnectedMerchants(
  cacheInSeconds: number
): Promise<Merchant[]> {
  try {
    const { content } = await apiGet<Merchant[]>(
      'merchants?connected=true',
      cacheInSeconds,
      [SELLERS_TAG]
    )
    return content.map(withTcMerchantContact)
  } catch (e) {
    console.error('GET connected merchants error')
    throw e
  }
}

/** Latest starred first. */
export async function getStarredMerchants(
  cacheInSeconds: number
): Promise<StarredMerchant[]> {
  try {
    const { content } = await apiGet<StarredMerchant[]>(
      'merchants/starred',
      cacheInSeconds,
      [SELLERS_TAG]
    )
    return content.map(({ merchant, posts }) => ({
      merchant: withTcMerchantContact(merchant),
      posts: posts.map(withTcContact)
    }))
  } catch (e) {
    console.error('GET starred merchants error')
    throw e
  }
}

export async function starMerchant(
  id: string,
  authKey: string,
  isStarred: boolean
): Promise<void> {
  await apiPatch(`merchants/${id}/star`, { authKey, isStarred })
}

export async function getMerchant(id: string): Promise<Merchant | undefined> {
  try {
    const { content } = await apiGet<Merchant>(`merchants/${id}`, 600, [
      SELLERS_TAG
    ])
    return content ? withTcMerchantContact(content) : content
  } catch (e) {
    if (e instanceof ApiError) return undefined
    console.error('GET merchant error')
    throw e
  }
}
