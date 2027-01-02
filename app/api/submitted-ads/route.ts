import { NextRequest } from 'next/server'
import { apiGet, apiPostFormData } from '../../../api/apiClient'
import { TRAP_FIELD } from '../../_lib/submittedAd'
import { apiErrorResponse } from '../_apiError'
import { dailyHash, requestIp } from '../_visitor'

/** 8 light photos are far below. */
const MAX_BODY_BYTES = 17 * 1024 * 1024

/** An ad sent from the form of the site. */
export async function POST(req: NextRequest) {
  const site = req.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin')
    return Response.json({ error: 'forbidden' }, { status: 403 })
  if (Number(req.headers.get('content-length')) > MAX_BODY_BYTES)
    return Response.json({ error: 'Photos trop lourdes' }, { status: 413 })
  try {
    const form = await req.formData()
    // Answered as a success: a robot has nothing to learn from it.
    if (form.get(TRAP_FIELD)) return new Response(null, { status: 204 })
    form.delete(TRAP_FIELD)
    form.set('visitor', dailyHash(requestIp(req)))
    await apiPostFormData('submitted-ads', form)
    return new Response(null, { status: 204 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}

/** Ads to review (site admin). */
export async function GET(req: NextRequest) {
  try {
    const authKey = req.headers.get('x-auth-key') ?? undefined
    const { content } = await apiGet('submitted-ads', 0, undefined, authKey)
    return Response.json(content)
  } catch (e) {
    return apiErrorResponse(e)
  }
}
