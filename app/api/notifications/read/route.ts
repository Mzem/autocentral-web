import { NextRequest } from 'next/server'
import { apiPost } from '../../../../api/apiClient'
import { apiErrorResponse } from '../../_apiError'

export async function POST(req: NextRequest) {
  try {
    const authKey = req.headers.get('x-auth-key') ?? undefined
    await apiPost('notifications/read', {}, authKey)
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}
