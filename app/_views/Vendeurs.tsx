import Link from 'next/link'
import { Metadata } from 'next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faLocationDot,
  faStore
} from '@fortawesome/free-solid-svg-icons'
import ConnectPageLink from '../_components/autocentral/ConnectPageLink'
import MakeLogo from '../_components/autocentral/MakeLogo'
import MerchantContact from '../_components/autocentral/MerchantContact'
import MerchantStarButton from '../_components/autocentral/MerchantStarButton'
import {
  getConnectedMerchants,
  type Merchant
} from '../../api/services/merchants.service'
import { merchantContact } from '../_lib/merchant-contact'
import { photoSrcSet } from '../_lib/photo'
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

/** Shop window of a seller: its cars first, then who sells them. */
function SellerCard({ merchant }: { merchant: Merchant }) {
  const { phones, whatsapp } = merchantContact(merchant)
  const photos = merchant.photos ?? []
  const makes = (merchant.makes ?? []).slice(0, 5)

  return (
    <article className='flex h-full flex-col overflow-hidden rounded-3xl bg-surface ring-1 ring-white/10'>
      <Link href={`/${merchant.id}`} className='group block flex-1'>
        <div className='grid h-52 grid-cols-3 grid-rows-2 gap-0.5 overflow-hidden bg-black sm:h-60'>
          {photos.length > 0 ? (
            photos
              .slice(0, photos.length < 3 ? 1 : 3)
              .map((photo, i, all) => (
                <img
                  key={photo}
                  sizes='(min-width: 768px) 400px, 92vw'
                  srcSet={photoSrcSet(photo)}
                  src={photo}
                  alt=''
                  loading='lazy'
                  className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                    i > 0
                      ? ''
                      : all.length === 1
                      ? 'col-span-3 row-span-2'
                      : 'col-span-2 row-span-2'
                  }`}
                />
              ))
          ) : (
            <span className='col-span-3 row-span-2 flex items-center justify-center bg-[radial-gradient(90%_120%_at_50%_0%,#371211_0%,transparent_75%)] text-white/30'>
              <FontAwesomeIcon icon={faStore} className='h-12 w-12' />
            </span>
          )}
        </div>

        <div className='relative px-4 pb-4 pt-3'>
          <div className='flex items-start gap-3.5'>
            {merchant.avatar ? (
              <img
                src={merchant.avatar}
                alt=''
                className='-mt-10 h-20 w-20 shrink-0 rounded-2xl object-cover shadow-xl ring-4 ring-surface'
              />
            ) : (
              <span className='-mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-surface-raised text-white/60 ring-4 ring-surface'>
                <FontAwesomeIcon icon={faStore} className='h-8 w-8' />
              </span>
            )}
            <div className='min-w-0 flex-1'>
              <h2 className='truncate text-xl font-extrabold tracking-tight'>
                {merchant.name}
              </h2>
              <p className='mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-ink-300'>
                <span>
                  {merchant.count > 0
                    ? `${merchant.count} voiture${
                        merchant.count > 1 ? 's' : ''
                      }`
                    : 'Bientôt en ligne'}
                </span>
                {merchant.regionName && (
                  <span className='inline-flex items-center gap-1'>
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className='h-3 w-3 text-brand-400'
                    />
                    {merchant.regionName}
                  </span>
                )}
              </p>
            </div>
            <FontAwesomeIcon
              icon={faArrowRight}
              className='mt-2 h-4 w-4 shrink-0 text-white/40 transition group-hover:translate-x-1 group-hover:text-white'
            />
          </div>

          {makes.length > 0 && (
            <ul
              aria-label='Marques en stock'
              className='mt-4 flex items-center gap-5 text-white/70 opacity-80'
            >
              {makes.map((make) => (
                <li key={make} className='flex list-none items-center'>
                  <MakeLogo make={make} className='h-5 max-w-14' />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Link>

      {phones.length > 0 && (
        <div className='flex gap-2.5 px-4 pb-4'>
          <MerchantContact
            merchantId={merchant.id}
            merchantName={merchant.name}
            phone={phones[0]}
            whatsapp={whatsapp}
            size='md'
          />
        </div>
      )}
    </article>
  )
}

export default async function Vendeurs() {
  const merchants = await getConnectedMerchants(REVALIDATE_SECONDS)

  return (
    <div className='text-white'>
      <h1 className='mt-6 text-balance text-3xl font-extrabold tracking-tight lg:mt-10 lg:text-5xl'>
        Vendeurs partenaires
      </h1>
      <p className='mt-2 max-w-xl text-pretty text-sm leading-relaxed text-ink-300 lg:text-base'>
        Leurs voitures arrivent ici directement depuis leur page Facebook.
      </p>

      {merchants.length === 0 && (
        <p className='mt-8 rounded-3xl bg-surface px-6 py-12 text-center text-sm text-ink-300 ring-1 ring-white/10'>
          Les premiers vendeurs partenaires arrivent bientôt.
        </p>
      )}

      <ul className='mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:mt-8 lg:gap-6'>
        {merchants.map((merchant) => (
          <li key={merchant.id} className='relative list-none'>
            <MerchantStarButton
              key={String(!!merchant.isStarred)}
              merchantId={merchant.id}
              isStarred={!!merchant.isStarred}
            />
            <SellerCard merchant={merchant} />
          </li>
        ))}
      </ul>

      <div className='mt-10 flex flex-col items-start gap-4 rounded-3xl bg-white p-6 text-ink-950 sm:flex-row sm:items-center sm:justify-between lg:p-8'>
        <div>
          <p className='text-xl font-extrabold tracking-tight'>
            Vous vendez des voitures ?
          </p>
          <p className='mt-1 text-sm text-ink-600'>
            Connectez votre page, vos annonces s&apos;affichent ici toutes
            seules.
          </p>
        </div>
        <ConnectPageLink className='shrink-0 px-4 py-3 text-sm' />
      </div>
    </div>
  )
}
