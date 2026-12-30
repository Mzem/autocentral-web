import { NextRequest } from 'next/server'
import { starMerchant } from '../../../../api/services/merchants.service'
import { apiErrorResponse } from '../../_apiError'
import { revalidateSellers } from '../../_revalidate'

// Admin-only (checked by the API): own section on the home for a seller.
export async function POST(req: NextRequest) {
  const { authKey, merchantId, isStarred } = await req.json()
  if (!authKey) return Response.json({ error: 'unauthorized' }, { status: 401 })
  if (typeof merchantId !== 'string' || !/^[a-z0-9-]{1,60}$/.test(merchantId))
    return Response.json({ error: 'bad merchant' }, { status: 400 })
  try {
    await starMerchant(merchantId, authKey, isStarred === true)
    revalidateSellers()
    return Response.json({ ok: true })
  } catch (e) {
    return apiErrorResponse(e)
  }
}
