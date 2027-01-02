'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import {
  faArrowLeft,
  faCheck,
  faPhone,
  faTrash
} from '@fortawesome/free-solid-svg-icons'
import { dotNumber } from '../../helpers'
import { AD_REVIEWED_EVENT, type SubmittedAd } from '../../_lib/submittedAd'
import { useMerchantKey } from '../../_lib/useMerchantKey'
import { fuelLabel } from '../../types'
import DetailGallery from '../tunisiancars/DetailGallery'
import OwnerLink from './OwnerLink'
import { LoginLink } from './PendingAds'

const buttonCls =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50'

/** Text sent to the seller, who answers on WhatsApp; the admin then decides. */
const confirmationText = (ad: SubmittedAd) =>
  `Bonjour, vous confirmez la publication de votre annonce *${ad.make} ${ad.model}* sur le site Autocentral.tn ?`

/** Everything about an ad sent by a visitor, to publish or delete it. */
export default function AdReview({ id }: { id: string }) {
  const { key, ready } = useMerchantKey()
  const [ad, setAd] = useState<SubmittedAd>()
  const [error, setError] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  /** Just published: its seller gets a personal link. */
  const [published, setPublished] = useState<{
    token: string
    phone?: string
    car: string
  }>()

  useEffect(() => {
    if (!key) return
    fetch(`/api/submitted-ads/${encodeURIComponent(id)}`, {
      headers: { 'x-auth-key': key }
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        setAd(await res.json())
      })
      .catch((e: Error) =>
        setError(
          e.message === '404'
            ? 'Annonce introuvable.'
            : "Impossible de charger l'annonce."
        )
      )
  }, [id, key])

  const decide = async (status: 'published' | 'deleted') => {
    if (!key || !ad) return
    if (
      status === 'deleted' &&
      !confirm('Supprimer cette annonce et ses photos ?')
    )
      return
    setIsBusy(true)
    const res = await fetch(`/api/submitted-ads/${encodeURIComponent(id)}`, {
      method: status === 'published' ? 'POST' : 'DELETE',
      headers: { 'x-auth-key': key }
    }).catch(() => null)
    const answer =
      res?.ok && status === 'published'
        ? await res.json().catch(() => null)
        : null
    setIsBusy(false)
    if (res?.ok) {
      if (answer?.token)
        setPublished({
          token: answer.token,
          phone: ad.phone,
          car: `${ad.make} ${ad.model}`
        })
      setAd({ id: ad.id, submittedAt: ad.submittedAt, status })
      window.dispatchEvent(new Event(AD_REVIEWED_EVENT))
    } else if (res?.status === 404)
      alert('Cette annonce a déjà été traitée. Rechargez la page.')
    else alert("L'action a échoué, réessayez.")
  }

  const rows: [string, string | undefined][] = ad
    ? [
        ['Marque', ad.make],
        ['Modèle', ad.model],
        ['Motorisation', ad.version],
        ['Année', ad.year?.toString()],
        [
          'Kilométrage',
          ad.km === undefined ? undefined : `${dotNumber(ad.km) ?? 0} km`
        ],
        ['Carburant', fuelLabel(ad.fuel)],
        ['Boîte', ad.gearbox],
        ['Puissance', ad.cv ? `${ad.cv} CV` : undefined],
        ['Couleur', ad.color],
        ['Région', ad.region],
        ['Téléphone', ad.phone]
      ]
    : []

  return (
    <div className='mx-auto min-h-screen w-[92%] max-w-3xl pb-16 pt-20 text-white'>
      <Link
        href='/a-valider'
        className='inline-flex items-center gap-2 text-sm text-white/70 hover:text-white'
      >
        <FontAwesomeIcon icon={faArrowLeft} className='h-3 w-3' />
        Annonces à valider
      </Link>
      {ready && !key && <LoginLink />}
      {error && <p className='mt-4 text-sm text-brand-300'>{error}</p>}

      {ad && ad.status !== 'pending' && (
        <div className='mt-6 rounded-lg bg-white/5 p-5 text-sm ring-1 ring-white/10'>
          {ad.status === 'published' ? (
            <>
              Annonce publiée.{' '}
              {/* Full page: a link would open it over this one. */}
              <a href={`/annonces/${ad.id}`} className='font-bold underline'>
                Voir l&apos;annonce
              </a>
              {published ? (
                <OwnerLink id={ad.id} {...published} />
              ) : (
                <p className='mt-3 text-white/70'>
                  Pour envoyer un lien à son vendeur :{' '}
                  <Link href='/a-valider/publiees' className='underline'>
                    annonces publiées
                  </Link>
                  .
                </p>
              )}
            </>
          ) : (
            'Annonce supprimée, avec ses photos et son numéro.'
          )}
        </div>
      )}

      {ad?.status === 'pending' && (
        <div className='mt-4 overflow-hidden rounded-xl bg-white p-4 text-ink-950 sm:p-6'>
          <DetailGallery images={ad.images ?? []} />
          <h1 className='mt-4 text-xl font-extrabold lg:text-2xl'>
            {ad.title}
          </h1>
          <p className='mt-1 text-2xl font-extrabold'>
            {dotNumber(ad.price)} DT
          </p>
          <dl className='mt-4 grid gap-x-8 text-sm sm:grid-cols-2'>
            {rows.map(
              ([label, value]) =>
                value && (
                  <div
                    key={label}
                    className='flex justify-between gap-4 border-b border-ink-100 py-2'
                  >
                    <dt className='text-ink-500'>{label}</dt>
                    <dd className='text-right font-semibold'>{value}</dd>
                  </div>
                )
            )}
          </dl>
          {ad.description && (
            <p className='mt-4 whitespace-pre-line break-words text-sm'>
              {ad.description}
            </p>
          )}

          <div className='mt-6 grid grid-cols-2 gap-2'>
            <a
              href={`https://wa.me/${ad.phone?.replace(
                /\D/g,
                ''
              )}?text=${encodeURIComponent(confirmationText(ad))}`}
              target='_blank'
              rel='noopener noreferrer'
              className={`${buttonCls} bg-whatsapp`}
            >
              <FontAwesomeIcon icon={faWhatsapp} className='h-4 w-4' />
              Valider par WhatsApp
            </a>
            <a href={`tel:${ad.phone}`} className={`${buttonCls} bg-ink-950`}>
              <FontAwesomeIcon icon={faPhone} className='h-4 w-4' />
              Appeler
            </a>
            <button
              type='button'
              disabled={isBusy}
              onClick={() => decide('published')}
              className={`${buttonCls} bg-success`}
            >
              <FontAwesomeIcon icon={faCheck} className='h-4 w-4' />
              Publier
            </button>
            <button
              type='button'
              disabled={isBusy}
              onClick={() => decide('deleted')}
              className={`${buttonCls} bg-danger`}
            >
              <FontAwesomeIcon icon={faTrash} className='h-4 w-4' />
              Supprimer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
