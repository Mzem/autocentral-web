import { NextRequest } from 'next/server'
import { apiDelete, apiPost } from '../../../../api/apiClient'
import { apiErrorResponse } from '../../_apiError'

/** Turns the push notifications on for this browser (site admin). */
export async function POST(req: NextRequest) {
  try {
    const { endpoint, keys } = await req.json()
    const authKey = req.headers.get('x-auth-key') ?? undefined
    await apiPost('notifications/subscriptions', { endpoint, keys }, authKey)
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { endpoint } = await req.json()
    await apiDelete('notifications/subscriptions', { endpoint })
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}
