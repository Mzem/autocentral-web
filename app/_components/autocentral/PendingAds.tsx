'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { dotNumber } from '../../helpers'
import type { SubmittedAd } from '../../_lib/submittedAd'
import { useMerchantKey } from '../../_lib/useMerchantKey'

/** Ads sent by the visitors, the oldest first. */
export default function PendingAds() {
  const { key, ready } = useMerchantKey()
  const [ads, setAds] = useState<SubmittedAd[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    if (!key) return
    fetch('/api/submitted-ads', { headers: { 'x-auth-key': key } })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        setAds(await res.json())
      })
      .catch(() => setError('Impossible de charger les annonces.'))
  }, [key])

  return (
    <div className='mx-auto min-h-screen w-[92%] max-w-3xl pb-16 pt-20 text-white'>
      <AdsTabs current='pending' />
      {ready && !key && <LoginLink />}
      {error && <p className='mt-4 text-sm text-brand-300'>{error}</p>}
      {ads?.length === 0 && (
        <p className='mt-4 text-sm text-white/70'>Aucune annonce en attente.</p>
      )}
      <ul className='mt-5 space-y-3'>
        {ads?.map((ad) => (
          <li key={ad.id} className='list-none'>
            <Link
              href={`/a-valider/${ad.id}`}
              className='flex items-center gap-4 overflow-hidden rounded-lg bg-white/5 pr-4 ring-1 ring-white/10 hover:bg-white/10'
            >
              <img
                src={ad.images?.[0]}
                alt=''
                loading='lazy'
                className='h-20 w-28 shrink-0 object-cover'
              />
              <span className='min-w-0 text-sm'>
                <span className='block truncate font-bold'>
                  {ad.make} {ad.model} {ad.year}
                </span>
                <span className='block text-white/70'>
                  {dotNumber(ad.price)} DT · {ad.region}
                </span>
                <span className='block text-xs text-white/50'>
                  {new Date(ad.submittedAt).toLocaleString('fr-FR', {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Ads to review, and those already published. */
export function AdsTabs({ current }: { current: 'pending' | 'published' }) {
  return (
    <>
      <h1 className='text-2xl font-extrabold'>Annonces des particuliers</h1>
      <nav className='mt-4 flex gap-2'>
        {(
          [
            ['pending', '/a-valider', 'À valider'],
            ['published', '/a-valider/publiees', 'Publiées']
          ] as const
        ).map(([id, href, label]) => (
          <Link
            key={id}
            href={href}
            aria-current={id === current ? 'page' : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              id === current ? 'bg-white text-black' : 'bg-white/10'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </>
  )
}

export function LoginLink() {
  return (
    <p className='mt-4 text-sm text-white/70'>
      <Link href='/login' className='underline'>
        Connectez-vous
      </Link>{' '}
      pour voir les annonces.
    </p>
  )
}
