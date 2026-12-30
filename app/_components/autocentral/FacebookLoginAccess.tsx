'use client'

import type { ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebook, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { useMerchantKey } from '../../_lib/useMerchantKey'

/**
 * "Continuer avec Facebook". Until Meta validates the app, Facebook refuses
 * everyone but its admins and testers: only they (`isOpen`) and our logged-in
 * admin get the button, the others are invited to write to us.
 */
export default function FacebookLoginAccess({
  isOpen,
  whatsappUrl,
  children
}: {
  isOpen: boolean
  whatsappUrl: string
  /** Shown along with the button. */
  children: ReactNode
}) {
  const { key } = useMerchantKey()

  if (!isOpen && !key)
    return (
      <div className='mt-8 rounded-2xl bg-surface p-5 ring-1 ring-white/10'>
        <p className='text-lg font-bold'>Bientôt disponible</p>
        <p className='mt-2 text-sm leading-relaxed text-ink-300'>
          La connexion automatique ouvre prochainement. Écrivez-nous pour être
          parmi les premiers showrooms connectés.
        </p>
        <a
          href={whatsappUrl}
          target='_blank'
          rel='noopener noreferrer'
          className='mt-5 inline-flex items-center gap-2.5 rounded-full bg-whatsapp px-7 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90'
        >
          <FontAwesomeIcon icon={faWhatsapp} className='h-5 w-5' />
          Écrire sur WhatsApp
        </a>
      </div>
    )

  return (
    <>
      {/* Plain anchor: an API route answering with a redirect. */}
      <a
        href='/api/facebook/connect'
        className='mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#1877F2] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f66d0]'
      >
        <FontAwesomeIcon icon={faFacebook} className='h-5 w-5' />
        Continuer avec Facebook
      </a>
      {children}
    </>
  )
}
