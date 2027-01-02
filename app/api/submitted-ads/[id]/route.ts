import { NextRequest } from 'next/server'
import { apiDelete, apiGet, apiPost } from '../../../../api/apiClient'
import { apiErrorResponse } from '../../_apiError'
import { revalidateSellers } from '../../_revalidate'

type Context = { params: { id: string } }

const authKeyOf = (req: NextRequest) =>
  req.headers.get('x-auth-key') ?? undefined
const pathOf = ({ params }: Context) =>
  `submitted-ads/${encodeURIComponent(params.id)}`

/** Review of an ad sent by a visitor (site admin). */
export async function GET(req: NextRequest, context: Context) {
  try {
    const { content } = await apiGet(
      pathOf(context),
      0,
      undefined,
      authKeyOf(req)
    )
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}

/** Publishes it, and returns the key of the seller's personal link. */
export async function POST(req: NextRequest, context: Context) {
  try {
    const { content } = await apiPost<{ token: string }>(
      `${pathOf(context)}/publish`,
      {},
      authKeyOf(req)
    )
    revalidateSellers()
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}

export async function DELETE(req: NextRequest, context: Context) {
  try {
    await apiDelete(pathOf(context), undefined, authKeyOf(req))
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}
