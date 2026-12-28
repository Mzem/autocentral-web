'use client'

import { useEffect, useState } from 'react'
import { useMerchantKey } from '../../_lib/useMerchantKey'
import LoginForm from '../LoginForm'

const HASH = '#admin'

/**
 * Tunisian Cars has no page but its home, whose "réalisations" are still managed
 * in place by a logged-in merchant: opening /#admin shows the login form over it.
 */
export default function AdminLogin() {
  const { key, ready } = useMerchantKey()
  const [asked, setAsked] = useState(false)

  useEffect(() => {
    const sync = () => setAsked(window.location.hash === HASH)
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  if (!asked || !ready || key) return null
  return (
    <div className='fixed inset-0 z-50 overflow-y-auto bg-black/90 px-4 pt-14'>
      <LoginForm
        nextPath='/'
        subtitle='Connectez-vous pour gérer les réalisations.'
      />
    </div>
  )
}
