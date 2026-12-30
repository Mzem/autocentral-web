import Link from 'next/link'
import { Metadata } from 'next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCircleCheck,
  faLocationDot,
  faCar,
  faStore,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons'
import ConnectPageLink from '../_components/autocentral/ConnectPageLink'
import MerchantStarButton from '../_components/autocentral/MerchantStarButton'
import { getConnectedMerchants } from '../../api/services/merchants.service'
import { AC_URL } from '../_lib/site'

const TITLE =
  "Vendeurs partenaires : showrooms de voitures d'occasion en Tunisie | Autocentral"
const DESCRIPTION =
  "Les vendeurs professionnels de voitures d'occasion et les showrooms dans toute la Tunisie, avec toutes leurs annonces."

const REVALIDATE_SECONDS = 300

/** Partner sellers = those who connected their Page (`/vendeurs`). */
export const vendeursMetadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${AC_URL}/vendeurs` },
  openGraph: {
    type: 'website',
    url: `${AC_URL}/vendeurs`,
    title: TITLE,
    description: DESCRIPTION,
    siteName: 'Autocentral',
    images: ['/autocentral/logo_rect.jpg']
  }
}

export default async function Vendeurs() {
  const merchants = await getConnectedMerchants(REVALIDATE_SECONDS)

  return (
    <div className='text-white'>
      <div className='mt-6 flex flex-wrap items-center justify-between gap-3 lg:mt-10'>
        <h1 className='inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight lg:text-3xl'>
          Vendeurs partenaires
          <span className='inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-bold text-brand-300 ring-1 ring-brand-500/30'>
            <FontAwesomeIcon icon={faCircleCheck} className='h-3.5 w-3.5' />
            PRO
          </span>
        </h1>

        <ConnectPageLink className='px-5 py-2.5' />
      </div>

      {merchants.length === 0 && (
        <p className='mt-8 rounded-2xl bg-surface px-6 py-12 text-center text-sm text-ink-300 ring-1 ring-white/10'>
          Les premiers vendeurs partenaires arrivent bientôt.
        </p>
      )}

      <ul className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-8'>
        {merchants.map((merchant) => (
          <li key={merchant.id} className='relative'>
            <MerchantStarButton
              key={String(!!merchant.isStarred)}
              merchantId={merchant.id}
              isStarred={!!merchant.isStarred}
            />
            <Link
              href={`/${merchant.id}`}
              className='group flex h-full items-stretch gap-4 overflow-hidden rounded-2xl bg-surface p-3 ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-surface-raised hover:ring-brand-500/40'
            >
              {merchant.avatar ? (
                <img
                  src={merchant.avatar}
                  alt={merchant.name}
                  className='h-28 w-28 shrink-0 rounded-xl object-cover'
                />
              ) : (
                <span className='flex h-28 w-28 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400'>
                  <FontAwesomeIcon icon={faStore} className='h-10 w-10' />
                </span>
              )}

              <div className='flex min-w-0 flex-1 flex-col'>
                <div className='flex items-center gap-1.5'>
                  <p className='truncate text-base font-bold lg:text-lg'>
                    {merchant.name}
                  </p>
                  {merchant.isShop && (
                    <FontAwesomeIcon
                      icon={faCircleCheck}
                      className='h-4 w-4 shrink-0 text-brand-400'
                    />
                  )}
                </div>

                <div className='mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-300 lg:text-sm'>
                  {merchant.regionName && (
                    <span className='inline-flex items-center gap-1'>
                      <FontAwesomeIcon
                        icon={faLocationDot}
                        className='h-3.5 w-3.5 text-brand-400'
                      />
                      {merchant.regionName}
                    </span>
                  )}
                  <span className='inline-flex items-center gap-1'>
                    <FontAwesomeIcon
                      icon={faCar}
                      className='h-3.5 w-3.5 text-brand-400'
                    />
                    {merchant.count > 0
                      ? `${merchant.count} annonce${
                          merchant.count > 1 ? 's' : ''
                        }`
                      : 'Annonces bientôt en ligne'}
                  </span>
                </div>

                {merchant.description && (
                  <p className='mt-2 line-clamp-2 text-xs leading-relaxed text-ink-400 lg:text-sm'>
                    {merchant.description}
                  </p>
                )}

                <span className='mt-auto inline-flex items-center gap-1 pt-2 text-xs font-semibold text-brand-400 opacity-0 transition-opacity group-hover:opacity-100'>
                  Voir les annonces
                  <FontAwesomeIcon icon={faArrowRight} className='h-3 w-3' />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
