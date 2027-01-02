'use client'

import { useEffect, useState } from 'react'
import { dotNumber } from '../../helpers'
import { STATE_LABELS, type PublishedAd } from '../../_lib/ownerAd'
import { useMerchantKey } from '../../_lib/useMerchantKey'
import OwnerLink from './OwnerLink'
import { AdsTabs, LoginLink } from './PendingAds'

const STATE_COLORS: Record<PublishedAd['state'], string> = {
  online: 'bg-success',
  sold: 'bg-brand-500',
  hidden: 'bg-white/20',
  deleted: 'bg-white/20'
}

const carOf = (ad: PublishedAd) => `${ad.make} ${ad.model}`

/** Found by car, place or number, whatever the spaces. */
const matches = (ad: PublishedAd, search: string) => {
  const flat = (text: string) => text.toLowerCase().replace(/\s/g, '')
  return flat(`${carOf(ad)}${ad.year}${ad.region}${ad.phone}`).includes(
    flat(search)
  )
}

/** Ads of the visitors already published, the latest first. */
export default function PublishedAds() {
  const { key, ready } = useMerchantKey()
  const [ads, setAds] = useState<PublishedAd[]>()
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!key) return
    fetch('/api/submitted-ads/published', { headers: { 'x-auth-key': key } })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        setAds(await res.json())
      })
      .catch(() => setError('Impossible de charger les annonces.'))
  }, [key])

  const shown = ads?.filter((ad) => matches(ad, search))

  return (
    <div className='mx-auto min-h-screen w-[92%] max-w-3xl pb-16 pt-20 text-white'>
      <AdsTabs current='published' />
      {ready && !key && <LoginLink />}
      {error && <p className='mt-4 text-sm text-brand-300'>{error}</p>}
      {!!ads?.length && (
        <input
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label='Rechercher une annonce'
          placeholder='Voiture, région ou téléphone'
          className='mt-5 w-full rounded-lg bg-white/10 px-3 py-2 text-base placeholder:text-white/50 sm:text-sm'
        />
      )}
      {shown?.length === 0 && (
        <p className='mt-4 text-sm text-white/70'>Aucune annonce.</p>
      )}
      <ul className='mt-5 space-y-3'>
        {shown?.map((ad) => (
          <li
            key={ad.id}
            className='list-none rounded-lg bg-white/5 p-3 ring-1 ring-white/10'
          >
            {/* Full page: a link would open it over this one. */}
            <a href={`/annonces/${ad.id}`} className='flex items-center gap-4'>
              <img
                src={ad.image}
                alt=''
                loading='lazy'
                className='h-20 w-28 shrink-0 rounded object-cover'
              />
              <span className='min-w-0 text-sm'>
                <span className='block truncate font-bold'>
                  {carOf(ad)} {ad.year}
                </span>
                <span className='block text-white/70'>
                  {dotNumber(ad.price)} DT · {ad.region}
                </span>
                <span className='block text-white/70'>{ad.phone}</span>
                <span className='mt-1 block text-xs text-white/50'>
                  <span
                    className={`mr-2 rounded px-1.5 py-0.5 font-semibold text-white ${
                      STATE_COLORS[ad.state]
                    }`}
                  >
                    {STATE_LABELS[ad.state]}
                  </span>
                  {new Date(ad.publishedAt).toLocaleDateString('fr-FR', {
                    dateStyle: 'medium'
                  })}
                </span>
              </span>
            </a>
            {ad.state !== 'deleted' && (
              <div className='mt-3'>
                <OwnerLink
                  id={ad.id}
                  car={carOf(ad)}
                  phone={ad.phone}
                  hasLink={ad.hasLink}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
