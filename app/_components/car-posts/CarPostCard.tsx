import Link from 'next/link'
import type { ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faCalendarDays,
  faGaugeHigh,
  faGasPump,
  faBolt,
  faGears,
  faClock,
  faLocationDot,
  faArrowTrendDown,
  faArrowTrendUp,
  faEquals
} from '@fortawesome/free-solid-svg-icons'
import { CarPostListItem } from '../../../api/services/car-posts.service'
import { dotNumber, NO_PRICE_TEXT, noPriceText } from '../../helpers'
import { fuelLabel } from '../../types'
import { whatsappNumber } from '../../_lib/merchant-contact'
import { AC_URL, isFeaturedMerchant } from '../../_lib/site'
import AdminCarControls from '../tunisiancars/AdminCarControls'
import CallButton from '../tunisiancars/CallButton'
import WhatsAppButton from '../tunisiancars/WhatsAppButton'
import CarImage, { RemovedBadge, SoldBadge } from './CarImage'
import Label from '../Label'
import EstimateButton from './EstimateButton'

/**
 * Standard listing card - the one used on the /annonces feed: a 4:3 photo with
 * the price + market-price symbol, then a black spec panel. For a logged-in
 * admin, the listings of the featured and connected sellers carry the star /
 * edit / delete controls.
 *
 * Listings of a partner seller (featured or connected) also carry the seller's
 * contact: an "Appeler" pill on the photo and the region - as the Tunisian Cars
 * showroom cards do. Every other listing shows neither.
 *
 * A removed ad (no longer online, only returned for the estimates) is greyed and
 * is not a link: it is a price reference, its detail can't be opened. In the
 * admin's list of deleted ads (`offline`), it is greyed but opens.
 *
 * Renders a grid <li>; the parent owns the <ul className='grid …'>.
 * `replaceNav` makes the link use router.replace (inside the detail modal, so ×
 * returns to the main screen rather than the previous listing).
 */
export default function CarPostCard({
  post,
  replaceNav = false,
  priority = false,
  action
}: {
  post: CarPostListItem
  replaceNav?: boolean
  /** First card of the page: its photo is loaded before the others. */
  priority?: boolean
  /** Admin button over the card, outside its link. */
  action?: ReactNode
}) {
  const spec = (icon: IconDefinition, value: ReactNode) =>
    value ? (
      <span className='inline-flex items-center gap-0.5'>
        <FontAwesomeIcon icon={icon} className='h-3 w-3 text-white' />
        {value}
      </span>
    ) : null

  const removed = !!post.isRemoved || !!post.offline
  // Partner sellers = featured ones + those who connected their Page.
  const partner =
    !removed &&
    (isFeaturedMerchant(post.merchant?.id) || !!post.merchant?.isConnected)
  const region = partner ? post.region?.name : undefined
  const title =
    post.title || `${post.make ?? ''} ${post.model ?? ''}`.trim() || 'Annonce'
  // On-behalf listings have no WhatsApp button: only the owner's "Appeler".
  const whatsapp =
    partner && !post.isOnBehalf
      ? whatsappNumber(post.phones ?? [post.phone])
      : undefined

  // No price: "Prix N.C." (or "Prix sur demande" for Tunisian Cars). Every
  // "Prix N.C." listing still on sale gets the "Estimer" button.
  const noPrice = noPriceText(post.merchant?.id)
  const canEstimate =
    !removed && !post.price && !post.isExpired && noPrice === NO_PRICE_TEXT

  const estim = post.estimatedPrice
  const estimIcon =
    estim?.color === 'GREEN'
      ? faArrowTrendDown
      : estim?.color === 'RED'
      ? faArrowTrendUp
      : faEquals
  const estimColor =
    estim?.color === 'GREEN'
      ? 'text-success'
      : estim?.color === 'RED'
      ? 'text-danger'
      : 'text-ink-200'

  const card = (
    <div className='relative flex w-full flex-col overflow-hidden bg-black'>
      <div className='relative aspect-[4/3] w-full overflow-hidden bg-ink-900'>
        <CarImage
          src={post.image}
          alt={post.title}
          priority={priority}
          className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
        />
        {removed ? (
          <RemovedBadge
            className='absolute left-2.5 top-2.5'
            reason={post.offline}
          />
        ) : (
          post.isExpired && <SoldBadge className='absolute left-2.5 top-2.5' />
        )}

        {/* Price pill + market-price symbol (or, without a price, the
            discreet "Estimer" button), together at bottom-left. */}
        <div className='absolute bottom-2.5 left-2.5 flex items-center'>
          <span
            className={`inline-flex h-7 items-center rounded-md px-2.5 text-xs font-extrabold shadow ${
              post.price
                ? 'mr-4 bg-brand/50 text-white ac:bg-titan/95 ac:text-blacknotopac'
                : 'mr-1.5 bg-black/55 text-white backdrop-blur-sm'
            }`}
          >
            {post.price ? `${dotNumber(post.price)} DT` : noPrice}
          </span>

          {canEstimate && <EstimateButton post={post} variant='card' />}

          {post.price && estim && (
            <span
              title={estim.text}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md bg-black/55 text-sm backdrop-blur-sm ${estimColor}`}
            >
              <FontAwesomeIcon icon={estimIcon} className='h-3.5 w-3.5' />
            </span>
          )}
        </div>

        {partner && !post.isExpired && (post.phone || whatsapp) && (
          <div className='absolute bottom-2.5 right-2.5 flex items-center gap-1.5'>
            {whatsapp && (
              <WhatsAppButton
                whatsapp={whatsapp}
                title={title}
                postId={post.id}
                postUrl={`${AC_URL}/annonces/${post.id}`}
              />
            )}
            {post.phone && <CallButton phone={post.phone} postId={post.id} />}
          </div>
        )}

        {/* Star / edit / delete - only rendered for a logged-in merchant. */}
        {partner && (
          // Keyed: React drops the key of this card when it is rendered on the
          // server, and a neighbour would inherit the state of the controls.
          <AdminCarControls
            key={`${post.id}-${!!post.isStarred}`}
            post={post}
          />
        )}
      </div>

      <div className='flex flex-col overflow-hidden bg-blackopac3 px-3 py-1.5 text-white'>
        <h3 className='truncate text-sm font-bold leading-tight lg:text-[0.95rem]'>
          {post.title || `${post.make ?? ''} ${post.model ?? ''}`.trim()}
        </h3>
        <div className='mt-0.5 flex flex-wrap items-center gap-x-2 text-[0.68rem] text-white/85 lg:text-xs'>
          {spec(faCalendarDays, post.year)}
          {spec(
            faGaugeHigh,
            post.km != null ? `${dotNumber(post.km)} km` : null
          )}
        </div>
        <div className='mt-0.5 flex flex-wrap items-center gap-x-1 text-[0.68rem] text-white/85 lg:text-xs'>
          {spec(faGasPump, post.fuel && <Label>{fuelLabel(post.fuel)}</Label>)}
          {spec(faBolt, post.cv ? `${post.cv} cv` : null)}
          {spec(faGears, post.gearbox && <Label>{post.gearbox}</Label>)}
        </div>
        {(post.publishedAtText || region) && (
          <div className='mt-1.5 flex items-center gap-1 text-[0.6rem] text-white/55'>
            {post.publishedAtText && (
              <>
                <FontAwesomeIcon icon={faClock} className='h-2.5 w-2.5' />
                Publié {post.publishedAtText}
              </>
            )}
            {region && (
              <span className='ml-auto inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-[0.68rem] text-white'>
                <FontAwesomeIcon
                  icon={faLocationDot}
                  className='h-3 w-3 text-white'
                />
                {region}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <li className='relative w-full list-none'>
      {post.isRemoved ? (
        <div
          aria-disabled='true'
          title="Cette annonce n'est plus en ligne"
          className='block cursor-not-allowed overflow-hidden opacity-60 shadow-card-light grayscale'
        >
          {card}
        </div>
      ) : (
        <Link
          href={`/annonces/${post.id}`}
          scroll={false}
          replace={replaceNav}
          className={`group block overflow-hidden shadow-card-light transition hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
            post.offline ? 'opacity-60 grayscale hover:opacity-100' : ''
          }`}
        >
          {card}
        </Link>
      )}
      {action}
    </li>
  )
}
