import { NextRequest, NextResponse } from 'next/server'
import { connectFacebookPages } from '../../../../api/services/facebook.service'
import { revalidateSellers } from '../../_revalidate'
import {
  type ConnectStatus,
  redirectUri,
  resultUrl,
  STATE_COOKIE
} from '../_oauth'

// Facebook sends the Page admin back here, with a one-time code or an error.
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  const finish = (status: ConnectStatus, merchantIds?: string[]) => {
    const res = NextResponse.redirect(resultUrl(req, status, merchantIds))
    res.cookies.set(STATE_COOKIE, '', { path: '/api/facebook', maxAge: 0 })
    return res
  }

  if (params.has('error') || params.has('error_code'))
    return finish(params.get('error') === 'access_denied' ? 'annule' : 'erreur')

  const code = params.get('code')
  const state = params.get('state')
  if (!code || !state || state !== req.cookies.get(STATE_COOKIE)?.value)
    return finish('erreur')

  try {
    const { connected, failed } = await connectFacebookPages(
      code,
      redirectUri(req)
    )
    if (connected.length === 0)
      return finish(failed.length > 0 ? 'refus' : 'aucune-page')
    revalidateSellers()
    return finish('ok', [...new Set(connected.map((p) => p.merchantId))])
  } catch {
    return finish('erreur')
  }
}
