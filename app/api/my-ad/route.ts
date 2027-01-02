import { NextRequest } from 'next/server'
import { apiDelete, apiGet, apiPatch } from '../../../api/apiClient'
import { AD_TOKEN_HEADER, type OwnerAd } from '../../_lib/ownerAd'
import { apiErrorResponse } from '../_apiError'
import { revalidateSellers } from '../_revalidate'

// The ad of a personal link: its key is checked by the API.
const tokenOf = (req: NextRequest) => ({
  [AD_TOKEN_HEADER]: req.headers.get(AD_TOKEN_HEADER) ?? ''
})

/** With the key of the admin if they are logged in: no notification then. */
const headersOf = (req: NextRequest) => {
  const authKey = req.headers.get('x-auth-key')
  return { ...tokenOf(req), ...(authKey ? { 'x-auth-key': authKey } : {}) }
}

export async function GET(req: NextRequest) {
  try {
    const { content } = await apiGet<OwnerAd>(
      'my-ad',
      0,
      undefined,
      undefined,
      tokenOf(req)
    )
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { price, km, description, isSold } = await req.json()
    await apiPatch('my-ad', { price, km, description, isSold }, headersOf(req))
    revalidateSellers()
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await apiDelete('my-ad', undefined, undefined, headersOf(req))
    revalidateSellers()
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}
