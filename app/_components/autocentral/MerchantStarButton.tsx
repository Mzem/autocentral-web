'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { useMerchantKey } from '../../_lib/useMerchantKey'

/** Admin only: gives a seller its own section on the home. */
export default function MerchantStarButton({
  merchantId,
  isStarred
}: {
  merchantId: string
  isStarred: boolean
}) {
  const { key } = useMerchantKey()
  const router = useRouter()
  const [starred, setStarred] = useState(isStarred)
  const [busy, setBusy] = useState(false)

  if (!key) return null

  const toggle = async () => {
    const next = !starred
    setBusy(true)
    setStarred(next)
    try {
      const res = await fetch('/api/admin/star-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authKey: key, merchantId, isStarred: next })
      })
      if (!res.ok)
        throw new Error(
          res.status === 403
            ? "réservé à l'administrateur du site"
            : `erreur ${res.status}`
        )
      router.refresh()
    } catch (err) {
      setStarred(!next)
      alert(`Échec : ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const label = starred ? "Retirer de l'accueil" : "Mettre sur l'accueil"
  return (
    <button
      type='button'
      aria-label={label}
      aria-pressed={starred}
      title={label}
      disabled={busy}
      onClick={toggle}
      className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 transition hover:bg-black/80 disabled:opacity-60 ${
        starred ? 'text-[#facc15]' : 'text-white/50'
      }`}
    >
      <FontAwesomeIcon icon={faStar} className='h-4 w-4' />
    </button>
  )
}
