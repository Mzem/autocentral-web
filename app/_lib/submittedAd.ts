/** An ad sent by a visitor, as the admin reviews it. */
export type SubmittedAd = {
  id: string
  status: 'pending' | 'published' | 'deleted'
  submittedAt: string
  /** Nothing below once reviewed. */
  phone?: string
  title?: string
  make?: string
  model?: string
  version?: string
  region?: string
  year?: number
  km?: number
  price?: number
  fuel?: string
  gearbox?: string
  color?: string
  cv?: number
  description?: string
  images?: string[]
}

/** Sent in the page once an ad is reviewed: the bell counts again. */
export const AD_REVIEWED_EVENT = 'ac-ad-reviewed'

/** Same limit as the API. */
export const MAX_AD_PHOTOS = 8

/** Name of the hidden field that only robots fill. */
export const TRAP_FIELD = 'website'
