import { NextRequest } from 'next/server'
import { apiPost } from '../../../../api/apiClient'
import type { LeadStats } from '../../../_lib/leadStats'
import { apiErrorResponse } from '../../_apiError'

// Views and contact clicks per seller. The API validates the key and scopes the
// result to the sellers it may see.
export async function POST(req: NextRequest) {
  const { authKey, days, search, merchantId } = await req.json()
  if (!authKey) {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }
  try {
    const { content } = await apiPost<LeadStats>('lead-events/stats', {
      authKey,
      days: Number(days) || 30,
      ...(search ? { search: String(search).slice(0, 100) } : {}),
      ...(merchantId ? { merchantId: String(merchantId) } : {})
    })
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}
