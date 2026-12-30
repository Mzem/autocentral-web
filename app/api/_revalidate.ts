import { revalidateTag } from 'next/cache'
import { SELLERS_TAG } from '../../api/apiClient'

/**
 * The home and the sellers' pages are cached: refresh them after a change. By
 * tag, not by path: the middleware rewrites the paths of autocentral.tn.
 */
export function revalidateSellers(): void {
  revalidateTag(SELLERS_TAG)
}
