export type LeadCounts = {
  view: number
  call: number
  whatsapp: number
  source: number
}

/** Response of the API's `lead-events/stats`. */
export type LeadStats = {
  /** Super admin: every professional seller, searchable by name. */
  allSellers: boolean
  totals: LeadCounts
  days: Array<LeadCounts & { day: string }>
  merchants: Array<LeadCounts & { merchantId: string; name: string }>
  posts: Array<
    LeadCounts & { postId: string; title: string; merchantId: string }
  >
}

export const contacts = (c: LeadCounts): number =>
  c.call + c.whatsapp + c.source
