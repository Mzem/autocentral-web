import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebookF, faInstagram } from '@fortawesome/free-brands-svg-icons'
import {
  faCircleCheck,
  faLocationArrow,
  faLocationDot,
  faStore
} from '@fortawesome/free-solid-svg-icons'
import type { Merchant } from '../../api/services/merchants.service'
import { merchantContact } from '../_lib/merchant-contact'
import MakeLogo from './autocentral/MakeLogo'
import MerchantContact from './autocentral/MerchantContact'

const ICON_LINK =
  'flex h-12 w-11 shrink-0 sm:w-12 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20'

/**
 * Showroom window: the seller's latest car as a full-width cover, its name and
 * contact over it, then the makes it sells. On phones, the contact also stays
 * at the bottom of the screen.
 */
export default function MerchantHeader({
  merchant,
  selectedMake
}: {
  merchant: Merchant
  /** Make the stock is filtered on (`?q=`). */
  selectedMake?: string
}) {
  const { phones, whatsapp } = merchantContact(merchant)
  const [cover, ...others] = merchant.photos ?? []
  const makes = merchant.makes ?? []
  const address = [merchant.regionDetail, merchant.address]
    .filter(Boolean)
    .join(' ')
  const description =
    merchant.description !== merchant.address ? merchant.description : undefined
  const contact = (
    <MerchantContact
      merchantId={merchant.id}
      merchantName={merchant.name}
      phone={phones[0]}
      whatsapp={whatsapp}
    />
  )

  return (
    <header className='text-white'>
      <div className='relative flex min-h-[72svh] items-end overflow-hidden bg-black lg:min-h-[34rem]'>
        {cover ? (
          <img
            src={cover}
            alt=''
            fetchPriority='high'
            className='absolute inset-0 h-[70%] w-full object-cover lg:h-full lg:opacity-80'
          />
        ) : (
          <div
            aria-hidden='true'
            className='absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,#371211_0%,transparent_75%)]'
          />
        )}
        <div
          aria-hidden='true'
          className='absolute inset-0 bg-gradient-to-t from-black from-30% via-black/50 via-55% to-black/10 lg:from-5% lg:via-black/40'
        />

        <div className='relative mx-auto w-[92%] pb-6 pt-24 xl:max-w-6xl lg:pb-10'>
          <div className='flex items-end justify-between gap-6'>
            <div className='min-w-0'>
              {merchant.avatar ? (
                <img
                  src={merchant.avatar}
                  alt=''
                  className='h-20 w-20 rounded-2xl object-cover shadow-2xl ring-2 ring-white/90 lg:h-24 lg:w-24'
                />
              ) : (
                <span className='flex h-20 w-20 items-center justify-center rounded-2xl bg-surface-raised text-white/70 ring-2 ring-white/20'>
                  <FontAwesomeIcon icon={faStore} className='h-8 w-8' />
                </span>
              )}
              {merchant.isConnected && (
                <p className='mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand-300'>
                  <FontAwesomeIcon
                    icon={faCircleCheck}
                    className='h-3.5 w-3.5'
                  />
                  Vendeur partenaire
                </p>
              )}
              <h1 className='mt-1.5 text-balance break-words text-4xl font-extrabold leading-[1.05] tracking-tight lg:text-6xl'>
                {merchant.name}
              </h1>
              <p className='mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80 lg:text-base'>
                <span className='font-semibold text-white'>
                  {merchant.count} voiture{merchant.count > 1 ? 's' : ''}
                </span>
                {merchant.regionName && (
                  <span className='inline-flex items-center gap-1.5'>
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className='h-3.5 w-3.5 text-brand-400'
                    />
                    {merchant.regionName}
                  </span>
                )}
              </p>
            </div>

            {others.length === 3 && (
              <div className='hidden shrink-0 gap-3 lg:flex'>
                {others.map((photo) => (
                  <img
                    key={photo}
                    src={photo}
                    alt=''
                    className='h-28 w-40 rounded-xl object-cover ring-1 ring-white/25'
                  />
                ))}
              </div>
            )}
          </div>

          <div className='mt-5 flex gap-2 sm:gap-2.5 lg:max-w-xl'>
            {/* On phones, the bar at the bottom of the screen has them. */}
            <div className='hidden flex-1 gap-2.5 md:flex'>{contact}</div>
            {merchant.gmapsLink && (
              <a
                href={merchant.gmapsLink}
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Itinéraire'
                className={ICON_LINK}
              >
                <FontAwesomeIcon icon={faLocationArrow} className='h-4 w-4' />
              </a>
            )}
            {merchant.fb && (
              <a
                href={merchant.fb}
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Facebook'
                className={ICON_LINK}
              >
                <FontAwesomeIcon icon={faFacebookF} className='h-4 w-4' />
              </a>
            )}
            {merchant.insta && (
              <a
                href={merchant.insta}
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Instagram'
                className={`${ICON_LINK} hidden sm:flex`}
              >
                <FontAwesomeIcon icon={faInstagram} className='h-4 w-4' />
              </a>
            )}
          </div>
        </div>
      </div>

      {(description || address) && (
        <div className='mx-auto w-[92%] space-y-2 pt-2 xl:max-w-6xl'>
          {description && (
            <p className='max-w-2xl text-pretty text-sm leading-relaxed text-white/75 lg:text-base'>
              {description}
            </p>
          )}
          {address && <p className='text-xs text-white/50'>{address}</p>}
        </div>
      )}

      {makes.length > 1 && (
        <nav
          aria-label='Marques en stock'
          className='mx-auto mt-6 flex w-full gap-2 overflow-x-auto px-[4%] [scrollbar-width:none] xl:max-w-6xl xl:px-0'
        >
          {[undefined, ...makes].map((make) => {
            const isSelected =
              (make ?? '').toLowerCase() === (selectedMake ?? '').toLowerCase()
            return (
              <Link
                key={make ?? 'all'}
                href={`/${merchant.id}${
                  make ? `?q=${encodeURIComponent(make)}` : ''
                }#stock`}
                aria-current={isSelected ? 'true' : undefined}
                className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                  isSelected
                    ? 'bg-brand-600 text-white'
                    : 'bg-white/[0.07] text-white/80 hover:bg-white/15'
                }`}
              >
                {make ? <MakeLogo make={make} /> : 'Toutes'}
              </Link>
            )
          })}
        </nav>
      )}

      {/* Phones: always at hand while browsing the stock. */}
      {phones.length > 0 && (
        <div className='fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-white/10 bg-black/85 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl md:hidden'>
          {contact}
        </div>
      )}
    </header>
  )
}
