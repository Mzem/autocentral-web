'use client'

import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRotateLeft } from '@fortawesome/free-solid-svg-icons'

/** Admin: puts a deleted ad back online, from its card. */
export default function ReactivateButton({
  postId,
  authKey,
  onDone
}: {
  postId: string
  authKey: string
  onDone: () => void
}) {
  const [busy, setBusy] = useState(false)

  const reactivate = async () => {
    setBusy(true)
    try {
      const res = await fetch('/api/car-post/reactivate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, authKey })
      })
      if (!res.ok) throw new Error(`erreur ${res.status}`)
      onDone()
    } catch (err) {
      setBusy(false)
      alert(`Échec de la réactivation : ${(err as Error).message}`)
    }
  }

  return (
    <button
      type='button'
      onClick={reactivate}
      disabled={busy}
      className='absolute right-2 top-2 z-10 inline-flex h-10 items-center gap-2 bg-success px-4 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60'
    >
      <FontAwesomeIcon icon={faRotateLeft} className='h-3.5 w-3.5' />
      {busy ? 'Réactivation…' : 'Réactiver'}
    </button>
  )
}
