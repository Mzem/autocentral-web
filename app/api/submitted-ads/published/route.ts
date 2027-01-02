import { NextRequest } from 'next/server'
import { apiGet } from '../../../../api/apiClient'
import type { PublishedAd } from '../../../_lib/ownerAd'
import { apiErrorResponse } from '../../_apiError'

/** Published ads of the visitors (site admin). */
export async function GET(req: NextRequest) {
  try {
    const { content } = await apiGet<PublishedAd[]>(
      'submitted-ads/published',
      0,
      undefined,
      req.headers.get('x-auth-key') ?? undefined
    )
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}
