'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { faPhone } from '@fortawesome/free-solid-svg-icons'
import { displayPhone } from '../../_lib/merchant-contact'
import { track } from '../../_lib/track'

/** "Appeler" + WhatsApp of a seller, side by side at the same width. */
export default function MerchantContact({
  merchantId,
  merchantName,
  phone,
  whatsapp,
  size = 'lg'
}: {
  merchantId: string
  merchantName: string
  phone?: string
  whatsapp?: string
  /** `lg` shows the number itself, `md` only "Appeler". */
  size?: 'md' | 'lg'
}) {
  const base = `inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-sm font-bold transition active:scale-[0.98] ${
    size === 'lg' ? 'h-12' : 'h-11'
  }`
  const message = `Bonjour ${merchantName}, je vous contacte depuis autocentral.tn`

  return (
    <>
      {phone && (
        <a
          href={`tel:${phone}`}
          onClick={() => track('call', { merchantId })}
          className={`${base} bg-white text-ink-950 hover:bg-white/85`}
        >
          <FontAwesomeIcon icon={faPhone} className='h-3.5 w-3.5' />
          {size === 'lg' ? displayPhone(phone) : 'Appeler'}
        </a>
      )}
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
          target='_blank'
          rel='noopener noreferrer'
          onClick={() => track('whatsapp', { merchantId })}
          className={`${base} bg-whatsapp text-white hover:opacity-90`}
        >
          <FontAwesomeIcon icon={faWhatsapp} className='h-5 w-5' />
          WhatsApp
        </a>
      )}
    </>
  )
}
