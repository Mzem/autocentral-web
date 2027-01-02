import { NextRequest } from 'next/server'
import { apiPost } from '../../../../../api/apiClient'
import { apiErrorResponse } from '../../../_apiError'

/** New personal link for the seller; the previous one stops working. */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { content } = await apiPost<{ token: string }>(
      `submitted-ads/${encodeURIComponent(params.id)}/owner-token`,
      {},
      req.headers.get('x-auth-key') ?? undefined
    )
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}
