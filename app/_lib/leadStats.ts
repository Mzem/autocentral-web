export type LeadCounts = {
  view: number
  call: number
  whatsapp: number
  source: number
}

export type SellerStats = LeadCounts & {
  merchantId: string
  name: string
  /** Connected its Facebook Page through the official Meta login. */
  isConnected: boolean
  /** Starred by the admin on the sellers page. */
  isStarred: boolean
}

/** Response of the API's `lead-events/stats`. */
export type LeadStats = {
  /** Super admin: every professional seller, searchable by name. */
  allSellers: boolean
  totals: LeadCounts
  days: Array<LeadCounts & { day: string }>
  merchants: SellerStats[]
  posts: Array<
    LeadCounts & { postId: string; title: string; merchantId: string }
  >
}

export const contacts = (c: LeadCounts): number =>
  c.call + c.whatsapp + c.source
