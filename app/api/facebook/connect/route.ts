import { randomBytes } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getFacebookLoginUrl } from '../../../../api/services/facebook.service'
import { redirectUri, resultUrl, STATE_COOKIE } from '../_oauth'

// "Continuer avec Facebook": off to Facebook's login window.
export async function GET(req: NextRequest) {
  const state = randomBytes(24).toString('hex')
  try {
    const url = await getFacebookLoginUrl(redirectUri(req), state)
    const res = NextResponse.redirect(url)
    res.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      // "lax": sent back when Facebook redirects here.
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api/facebook',
      maxAge: 15 * 60
    })
    return res
  } catch {
    return NextResponse.redirect(resultUrl(req, 'erreur'))
  }
}
