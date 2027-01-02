import { NextRequest } from 'next/server'
import { apiGet } from '../../../api/apiClient'
import { apiErrorResponse } from '../_apiError'

/** Bell of the site admin. */
export async function GET(req: NextRequest) {
  const authKey = req.headers.get('x-auth-key')
  if (!authKey) return Response.json({ error: 'forbidden' }, { status: 403 })
  try {
    const { content } = await apiGet('notifications', 0, undefined, authKey)
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}
