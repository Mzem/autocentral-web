'use client'

import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import {
  faCalendarDays,
  faBookOpen,
  faCheck,
  faChevronDown,
  faClock,
  faGasPump,
  faGaugeHigh,
  faGears,
  faLocationDot,
  faOilCan,
  faPhone,
  faShareNodes,
  faShop,
  faChevronRight,
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { sharpImage } from '../../../api/services/new-cars.service'
import { CarPost } from '../../../api/services/car-posts.service'
import { dotNumber, NO_PRICE_TEXT, noPriceText } from '../../helpers'
import Label from '../Label'
import EstimateButton from '../car-posts/EstimateButton'
import { fuelLabel } from '../../types'
import { Linkify } from '../../Linkify'
import { guideHref } from '../../_lib/guide'
import LinkCard from '../guides/LinkCard'
import { AC_URL, TC_MERCHANT_ID, isPartnerSeller } from '../../_lib/site'
import { track } from '../../_lib/track'
import { fetchCarPostDetail } from '../../_lib/useMerchantKey'
import DetailGallery from './DetailGallery'
import CarPostCard from '../car-posts/CarPostCard'
import { OFFLINE_LABELS } from '../car-posts/CarImage'

// The guide and new-car cards: what follows them stays close, all three being
// on white.
const isLink = (band?: { key: string }) =>
  band?.key === 'guide' || band?.key === 'new-version'

// A usable phone/whatsapp number: not blank, not a malformed "+216undefined"
// style value, and with at least a handful of real digits.
const isValid = (v: unknown) => {
  const s = String(v ?? '')
    .trim()
    .toLowerCase()
  if (!s || s.includes('undefined') || s.includes('null')) return false
  return s.replace(/\D/g, '').length >= 6
}

function Skeleton() {
  return (
    <div className='animate-pulse'>
      <div className='mx-auto w-full max-w-2xl px-4 py-6 lg:py-8'>
        <div className='aspect-[4/3] w-full rounded-lg bg-ink-100' />
        <div className='mt-5 space-y-4'>
          <div className='h-8 w-2/3 rounded bg-ink-100' />
          <div className='h-10 w-1/3 rounded bg-ink-100' />
        </div>
      </div>
    </div>
  )
}

function Content({ post }: { post: CarPost }) {
  const [ficheOpen, setFicheOpen] = useState(false)

  useEffect(() => track('view', { postId: post.id }), [post.id])

  const title =
    post.title ?? (`${post.make ?? ''} ${post.model ?? ''}`.trim() || 'Annonce')

  const rawPhones =
    post.phones && post.phones.length > 0
      ? post.phones
      : post.phone
      ? [post.phone]
      : []
  const phones = rawPhones.filter(isValid)

  const isTunisianCars = post.merchant?.id === TC_MERCHANT_ID
  // Only the partner listings show who sells the car. On-behalf ones don't, and
  // the API leaves the seller out of those read on another site.
  const showContact = post.isPartner && !(isTunisianCars && post.isOnBehalf)
  const sellerName = isTunisianCars
    ? 'Tunisian Cars'
    : post.merchant?.name || 'le vendeur'
  // The WhatsApp number is the one flagged as such on the post (a mobile).
  const whatsappDigits = String(post.whatsapp ?? '').replace(/\D/g, '')
  // The listing's own URL (for the WhatsApp text).
  const postUrl = `${AC_URL}/annonces/${post.id}`
  const showSimilar =
    !isTunisianCars && !!post.similar && post.similar.length > 0
  const hasOptions = !!post.options && post.options.length > 1

  // Spec values (each shown on its own line group).
  const yearVal = post.year ? `${post.year}` : null
  const kmVal = post.km != null ? `${dotNumber(post.km)} km` : null
  const motorVal =
    `${post.cylinder ? post.cylinder + ' ' : ''}${
      post.cv ? post.cv + ' cv' : ''
    }`.trim() || null
  const fuelVal = post.fuel ? fuelLabel(post.fuel) : null
  const gearboxVal = post.gearbox || null
  const regionVal = post.region?.name || null

  const eng = post.carEngine
  const hasSpecs = !!(
    yearVal ||
    kmVal ||
    motorVal ||
    fuelVal ||
    gearboxVal ||
    regionVal ||
    eng
  )

  const share = () => {
    const url = postUrl
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title, url }).catch(() => {})
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {})
    }
  }

  // One spec: white icon + label/value, for the dark specs band.
  const specItem = (
    icon: IconDefinition,
    label: string,
    value: string | null
  ) =>
    value ? (
      <div className='flex items-center gap-2.5'>
        <FontAwesomeIcon icon={icon} className='h-4 w-4 shrink-0 text-white' />
        <div className='min-w-0'>
          <dt className='text-[0.6rem] font-medium uppercase tracking-wide text-white/45'>
            <Label>{label}</Label>
          </dt>
          <dd className='truncate text-sm font-semibold'>
            <Label>{value}</Label>
          </dd>
        </div>
      </div>
    ) : null

  // One "fiche technique" row (label ─ value).
  const ficheRow = (label: string, value: string | null | undefined) =>
    value ? (
      <div className='flex items-center justify-between gap-4 border-b border-white/10 pb-2'>
        <dt className='text-xs text-white/50'>{label}</dt>
        <dd className='text-sm font-semibold text-white'>{value}</dd>
      </div>
    ) : null

  const priceNode = post.price ? (
    <p className='text-3xl font-extrabold text-brand-600 ac:text-blacknotopac'>
      {dotNumber(post.price)} DT
    </p>
  ) : (
    // No price: "Prix N.C." + a discreet "Estimer" (pre-filled estimate page);
    // Tunisian Cars listings read "Prix sur demande", without it.
    <div className='flex flex-wrap items-center gap-3'>
      <p className='text-2xl font-bold text-ink-500'>
        {noPriceText(post.merchant?.id)}
      </p>
      {!post.isExpired && noPriceText(post.merchant?.id) === NO_PRICE_TEXT && (
        <EstimateButton post={post} variant='detail' />
      )}
    </div>
  )

  const contact = showContact && (
    <div className='mt-3 flex flex-col gap-3 rounded-lg bg-ink-50 p-4 ring-1 ring-ink-100'>
      <p className='inline-flex items-center gap-2 text-sm font-bold'>
        <FontAwesomeIcon icon={faShop} className='h-4 w-4 text-brand-500' />
        <span>
          Vendu par{' '}
          {isPartnerSeller(post.merchant) ? (
            <Link
              href={`/${post.merchant?.id}`}
              className='text-brand-600 underline underline-offset-4 hover:text-brand-500'
            >
              {sellerName}
            </Link>
          ) : (
            sellerName
          )}
        </span>
      </p>
      <div className='flex flex-col gap-2.5'>
        {phones.map((phone) => {
          const digits = phone.toString().replace(/\D/g, '')
          const onWhatsapp = digits === whatsappDigits
          return (
            <div key={phone} className='flex flex-wrap items-center gap-2'>
              <a
                href={`tel:${phone}`}
                onClick={() => track('call', { postId: post.id })}
                className='inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 ac:bg-brand-600 ac:hover:bg-brand-500'
              >
                <FontAwesomeIcon icon={faPhone} className='h-3.5 w-3.5' />
                {dotNumber(phone.toString().replace('+216', ''))}
              </a>
              {onWhatsapp && (
                <a
                  href={`https://wa.me/${digits}?text=${encodeURIComponent(
                    `Bonjour, votre annonce ${title} m'intéresse - ${postUrl}`
                  )}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='WhatsApp'
                  onClick={() => track('whatsapp', { postId: post.id })}
                  className='inline-flex items-center gap-1.5 rounded-lg bg-whatsapp px-3.5 py-1.5 text-sm font-semibold text-white transition-opacity hover:opacity-90'
                >
                  <FontAwesomeIcon icon={faWhatsapp} className='h-4 w-4' />
                  WhatsApp
                </a>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  // Sections. Each carries a fixed background so specs & description are always
  // white-on-black (legible), while details / similar stay white.
  const bands: { key: string; dark: boolean; node: ReactNode }[] = [
    {
      key: 'main',
      dark: false,
      node: (
        <>
          <DetailGallery
            images={post.images}
            source={post.source}
            sourceUrl={post.urlSource}
            hasContact={showContact}
            onSourceClick={() => track('source', { postId: post.id })}
          />
          {contact}
          <div className='mt-5'>
            {post.isExpired && (
              <span className='mb-3 inline-flex w-fit items-center rounded-md bg-red/70 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white'>
                Vendu
              </span>
            )}
            <h1 className='text-2xl font-extrabold leading-tight tracking-tight lg:text-3xl'>
              {title}
            </h1>
            <p className='mt-1 text-sm text-ink-500'>
              {[post.year, post.make, post.model].filter(Boolean).join(' ')}
            </p>
            {post.publishedAtText && (
              <p className='mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-400'>
                <FontAwesomeIcon icon={faClock} className='h-3 w-3' />
                Publié {post.publishedAtText}
              </p>
            )}
            <div className='mt-4'>{priceNode}</div>
            <button
              type='button'
              onClick={share}
              className='mt-4 inline-flex items-center gap-2 rounded-lg border border-ink-200 px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition-colors hover:bg-ink-50'
            >
              <FontAwesomeIcon icon={faShareNodes} className='h-3.5 w-3.5' />
              <Label>Partager</Label>
            </button>
          </div>
        </>
      )
    }
  ]

  if (hasSpecs) {
    bands.push({
      key: 'specs',
      dark: true,
      node: (
        <>
          <dl className='space-y-3'>
            {/* Two-column grid so Kilométrage and Carburant line up at the
                half (aligned under each other). */}
            {(yearVal || kmVal) && (
              <div className='grid grid-cols-2 gap-x-6'>
                <div>{specItem(faCalendarDays, 'Année', yearVal)}</div>
                <div>{specItem(faGaugeHigh, 'Kilométrage', kmVal)}</div>
              </div>
            )}
            {(motorVal || fuelVal) && (
              <div className='grid grid-cols-2 gap-x-6'>
                <div>{specItem(faOilCan, 'Motorisation', motorVal)}</div>
                <div>{specItem(faGasPump, 'Carburant', fuelVal)}</div>
              </div>
            )}
            {specItem(faGears, 'Boîte', gearboxVal)}
            {specItem(faLocationDot, 'Localisation', regionVal)}
          </dl>

          {hasOptions && (
            <div className='mt-6'>
              <p className='text-[0.6rem] font-medium uppercase tracking-wide text-white/45'>
                Options
              </p>
              <div className='mt-2 flex flex-wrap gap-2'>
                {post.options!.map((option, i) => (
                  <span
                    key={i}
                    className='rounded-md bg-white/10 px-3 py-1 text-xs font-medium text-white/90'
                  >
                    {option}
                  </span>
                ))}
              </div>
            </div>
          )}

          {eng && (
            <div className='mt-6 border-t border-white/10 pt-4'>
              <button
                type='button'
                onClick={() => setFicheOpen((o) => !o)}
                className='flex w-full items-center justify-between gap-2 text-left text-sm font-semibold text-white'
              >
                Fiche technique
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`h-3.5 w-3.5 shrink-0 text-white/70 transition-transform ${
                    ficheOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {ficheOpen && (
                <dl className='mt-4 space-y-2'>
                  {ficheRow('Motorisation', eng.engineName)}
                  {ficheRow('Cylindrée', eng.cylinder)}
                  {ficheRow('Carburant', eng.fuel ? fuelLabel(eng.fuel) : null)}
                  {ficheRow('Puissance', eng.hp ? `${eng.hp} ch` : null)}
                  {ficheRow('Couple', eng.torque ? `${eng.torque} Nm` : null)}
                </dl>
              )}
            </div>
          )}
        </>
      )
    })
  }

  if (post.description) {
    bands.push({
      key: 'desc',
      dark: true,
      node: (
        <>
          <h2 className='text-[0.7rem] font-semibold uppercase tracking-wide text-white/45'>
            Description
          </h2>
          <p className='mt-2 text-sm leading-relaxed text-white/80'>
            {post.description.split('\n').map((line, i) => (
              <span key={i}>
                <Linkify text={line} />
                <br />
              </span>
            ))}
          </p>
        </>
      )
    })
  }

  // What to look at on this engine. No verdict here: the ad is someone's car,
  // the opinion and its sources are in the guide.
  const checks = post.reliability?.checks ?? []
  if (!isTunisianCars && !post.isExpired && post.guidePath) {
    bands.push({
      key: 'guide',
      dark: false,
      node: (
        <>
          {checks.length > 0 && (
            <div className='mb-4'>
              <h2 className='text-base font-extrabold'>
                À vérifier avant d&apos;acheter
              </h2>
              <ul className='mt-2 flex flex-col gap-1.5'>
                {checks.map((check) => (
                  <li key={check} className='flex gap-2 text-sm leading-snug'>
                    <FontAwesomeIcon
                      icon={faCheck}
                      className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500'
                    />
                    {check}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <LinkCard
            href={guideHref(post.guidePath)}
            icon={faBookOpen}
            title={`Guide d'achat ${[post.make, post.model]
              .filter(Boolean)
              .join(' ')}`}
          >
            Quel moteur choisir, la vignette, les prix
          </LinkCard>
        </>
      )
    })
  }

  // The new car it was: a compact link, smaller than a similar-car card.
  const newVersion = !isTunisianCars ? post.newVersion : undefined
  if (newVersion) {
    bands.push({
      key: 'new-version',
      dark: false,
      node: (
        <Link
          href={`/neuf/${newVersion.makeId}/${newVersion.modelSlug}${
            newVersion.id ? `?v=${encodeURIComponent(newVersion.id)}` : ''
          }`}
          className='group flex items-center gap-3 rounded-xl bg-ink-50 p-2.5 pr-4 ring-1 ring-ink-100 transition-colors hover:bg-ink-100 hover:ring-ink-200'
        >
          <span className='flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white'>
            {newVersion.image ? (
              <img
                src={sharpImage(newVersion.image)}
                alt=''
                loading='lazy'
                className='max-h-full max-w-full object-contain'
              />
            ) : null}
          </span>
          <span className='min-w-0 flex-1'>
            <span className='block text-sm font-bold text-ink-950'>
              Voir le modèle neuf
            </span>
            <span className='block truncate text-xs text-ink-600'>
              {[newVersion.makeName, newVersion.modelName, newVersion.name]
                .filter(Boolean)
                .join(' ')}
            </span>
            {(newVersion.priceAtYear || newVersion.price) && (
              <span className='block text-xs font-semibold text-ink-800'>
                {/* Model-only match: its "à partir de" price ("dès"). */}
                {newVersion.priceAtYear
                  ? `Neuve en ${newVersion.priceAtYear.year} : ${
                      newVersion.id ? '' : 'dès '
                    }${dotNumber(newVersion.priceAtYear.price)} DT`
                  : `${
                      newVersion.isAvailable
                        ? 'Neuve aujourd’hui'
                        : 'Dernier prix neuf'
                    } : ${newVersion.id ? '' : 'dès '}${dotNumber(
                      newVersion.price
                    )} DT`}
              </span>
            )}
          </span>
          <FontAwesomeIcon
            icon={faChevronRight}
            className='h-3.5 w-3.5 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5'
          />
        </Link>
      )
    })
  }

  if (showSimilar) {
    bands.push({
      key: 'similar',
      dark: false,
      node: (
        <>
          <h2 className='mb-4 text-xl font-extrabold tracking-tight'>
            Véhicules similaires
          </h2>
          {/* Standard (non-admin) cards - 2 per row then 1, like ShowroomCars. */}
          <ul className='grid grid-cols-1 gap-5 md:grid-cols-2'>
            {post.similar!.map((similar) => (
              <CarPostCard key={similar.id} post={similar} replaceNav />
            ))}
          </ul>
        </>
      )
    })
  }

  return (
    <article>
      {post.offline && (
        <p className='flex min-h-[3.75rem] items-center gap-2 bg-danger py-2.5 pl-4 pr-16 text-sm font-bold text-white'>
          <FontAwesomeIcon icon={faEyeSlash} className='h-4 w-4 shrink-0' />
          Annonce {OFFLINE_LABELS[post.offline].toLowerCase()} (vue admin)
        </p>
      )}
      {bands.map((band, i) => (
        <section
          key={band.key}
          className={
            band.dark ? 'bg-ink-950 text-white' : 'bg-white text-ink-950'
          }
        >
          <div
            className={`mx-auto w-full max-w-2xl px-4 ${
              !isLink(bands[i - 1])
                ? 'pt-6 lg:pt-8'
                : isLink(band)
                ? ''
                : 'pt-3'
            } ${isLink(band) && bands[i + 1] ? 'pb-3' : 'pb-6 lg:pb-8'}`}
          >
            {band.node}
          </div>
        </section>
      ))}
    </article>
  )
}

/**
 * Renders a listing detail. On the full page it receives the already-fetched
 * `post` (SSR). In the modal it receives only `postId` and fetches on the
 * client - so the modal opens instantly and shows a loading skeleton while the
 * data arrives.
 */
export default function CarPostDetail({
  post: postProp,
  postId
}: {
  post?: CarPost
  postId?: string
}) {
  const [state, setState] = useState<CarPost | null | 'error' | 'notfound'>(
    postProp ?? null
  )

  useEffect(() => {
    if (postProp || !postId) return
    let active = true
    fetchCarPostDetail(postId)
      .then((res) => res.json())
      .then((p) => {
        if (active) setState(p && p.id ? (p as CarPost) : 'notfound')
      })
      .catch(() => {
        if (active) setState('error')
      })
    return () => {
      active = false
    }
  }, [postId, postProp])

  if (state === null) return <Skeleton />
  if (state === 'error')
    return (
      <div className='py-12 text-center text-ink-500'>
        Impossible de charger l&apos;annonce.
      </div>
    )
  if (state === 'notfound')
    return (
      <div className='py-10 text-center text-ink-500'>
        Annonce introuvable ou expirée.
      </div>
    )
  return <Content post={state} />
}
