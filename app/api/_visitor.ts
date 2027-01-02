import { createHmac } from 'crypto'
import type { NextRequest } from 'next/server'

export function requestIp(req: NextRequest): string {
  return (
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    ''
  )
}

/** One-way hash, different every day: nothing of the visitor is stored. */
export function dailyHash(visitor: string): string {
  const day = new Date().toISOString().slice(0, 10)
  return createHmac('sha256', process.env.API_KEY ?? '')
    .update(`${day}|${visitor}`)
    .digest('hex')
    .slice(0, 32)
}
