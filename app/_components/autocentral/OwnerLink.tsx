'use client'

import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { faCopy, faLink } from '@fortawesome/free-solid-svg-icons'
import { ownerLinkUrl, ownerLinkWhatsappUrl } from '../../_lib/ownerAd'
import { useMerchantKey } from '../../_lib/useMerchantKey'

const buttonCls =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50'

/**
 * For the admin: sends the seller their personal link. It can only be shown
 * once, so that a lost one is replaced. In two steps, since phones refuse to
 * open WhatsApp by themselves after a request.
 */
export default function OwnerLink({
  id,
  car,
  phone,
  token: firstToken,
  hasLink
}: {
  id: string
  car: string
  phone?: string
  /** Given when the ad has just been published. */
  token?: string
  hasLink?: boolean
}) {
  const { key } = useMerchantKey()
  const [token, setToken] = useState(firstToken)
  const [isBusy, setIsBusy] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const renew = async () => {
    if (!key) return
    if (
      hasLink &&
      !confirm("Créer un nouveau lien ? L'ancien ne marchera plus.")
    )
      return
    setIsBusy(true)
    const res = await fetch(
      `/api/submitted-ads/${encodeURIComponent(id)}/owner-token`,
      { method: 'POST', headers: { 'x-auth-key': key } }
    ).catch(() => null)
    const answer = res?.ok ? await res.json().catch(() => null) : null
    setIsBusy(false)
    if (answer?.token) setToken(answer.token)
    else alert("Le lien n'a pas été créé, réessayez.")
  }

  const copy = async () => {
    if (!token) return
    try {
      await navigator.clipboard.writeText(ownerLinkUrl(token))
      setIsCopied(true)
    } catch {
      prompt('Lien du vendeur :', ownerLinkUrl(token))
    }
  }

  if (!token)
    return (
      <button
        type='button'
        disabled={isBusy}
        onClick={renew}
        className={`${buttonCls} bg-white/10`}
      >
        <FontAwesomeIcon icon={faLink} className='h-3.5 w-3.5' />
        {hasLink ? 'Refaire son lien' : 'Créer son lien'}
      </button>
    )

  return (
    <div className='mt-3 flex flex-wrap gap-2'>
      {phone && (
        <a
          href={ownerLinkWhatsappUrl({ id, car, phone, token })}
          target='_blank'
          rel='noopener noreferrer'
          className={`${buttonCls} bg-whatsapp`}
        >
          <FontAwesomeIcon icon={faWhatsapp} className='h-4 w-4' />
          Envoyer son lien au vendeur
        </a>
      )}
      <button
        type='button'
        onClick={copy}
        className={`${buttonCls} bg-white/10`}
      >
        <FontAwesomeIcon icon={faCopy} className='h-3.5 w-3.5' />
        {isCopied ? 'Lien copié' : 'Copier le lien'}
      </button>
    </div>
  )
}
