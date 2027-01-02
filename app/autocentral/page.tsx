import type { Metadata } from 'next'
import Link from 'next/link'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faArrowRight,
  faArrowsRotate,
  faBookOpen,
  faChartLine,
  faCircleCheck,
  faGavel,
  faMagnifyingGlass,
  faStar,
  faStore,
  faCarSide
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { getAuctions } from '../../api/services/auctions.service'
import {
  CarPostListItem,
  getFeaturedCarPosts
} from '../../api/services/car-posts.service'
import { getHomeFigures } from '../../api/services/home-figures.service'
import {
  getStarredMerchants,
  type StarredMerchant
} from '../../api/services/merchants.service'
import FiguresStrip from '../_components/autocentral/FiguresStrip'
import AddAdButton from '../_components/autocentral/submit-ad/AddAdButton'
import CarPostCard from '../_components/car-posts/CarPostCard'
import AddCarButton from '../_components/tunisiancars/AddCarButton'
import FacebookSyncButton from '../_components/tunisiancars/FacebookSyncButton'
import { acPageMetadata } from '../_lib/site-metadata'

// Same page for every visitor: render once, refresh every 5 minutes.
export const revalidate = 300

export const metadata: Metadata = acPageMetadata({
  title: "Voitures d'occasion en Tunisie - toutes les annonces | Autocentral",
  description:
    "Autocentral regroupe les annonces de voitures d'occasion de toute la Tunisie - sites d'annonces, pages Facebook et Instagram des vendeurs - dans un seul moteur de recherche. Estimation de prix et enchères de la douane. 100% gratuit."
})

// What the site offers, as title-only tiles (the home has no image). The
// auctions tile only while some auction is open (like the menu entry).
const highlights = (
  hasAuctions: boolean
): { icon: IconDefinition; title: string }[] => [
  { icon: faArrowsRotate, title: 'Mise à jour en continu' },
  { icon: faChartLine, title: 'Estimations de prix' },
  ...(hasAuctions ? [{ icon: faGavel, title: 'Enchères de la douane' }] : []),
  { icon: faCircleCheck, title: '100% gratuit' }
]

/** The two buttons under the hero, on one line even on a small phone. */
const actionCls =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-3 text-[0.8rem] font-semibold text-white transition-colors xs:px-2 xs:text-[0.7rem] md:px-5 md:text-sm'

/** Link to the search engine, which also covers the other sites. */
function OtherSellersLink() {
  return (
    <Link
      href='/annonces'
      className='inline-flex max-w-full items-center gap-2 rounded-full bg-brand-600 px-5 py-3.5 text-center text-sm sm:px-7 font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-500'
    >
      <FontAwesomeIcon icon={faMagnifyingGlass} className='h-4 w-4' />
      Rechercher parmi toutes les annonces
      <FontAwesomeIcon icon={faArrowRight} className='h-3.5 w-3.5' />
    </Link>
  )
}

// A few brands to illustrate the new-car entry (local logos, no API call: the
// home is ISR and must not depend on the catalogue being up).
const NEW_CAR_TEASER_MAKES = [
  ['peugeot', 'Peugeot'],
  ['volkswagen', 'Volkswagen'],
  ['kia', 'Kia'],
  ['hyundai', 'Hyundai'],
  ['renault', 'Renault'],
  ['toyota', 'Toyota'],
  ['chery', 'Chery'],
  ['mg', 'MG'],
  ['byd', 'BYD'],
  ['geely', 'Geely']
] as const

/** A starred seller and its latest listings. */
function SellerSection({
  merchant,
  posts,
  priority
}: StarredMerchant & { priority: boolean }) {
  return (
    <div className='mt-12 lg:mt-16'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2 className='flex min-w-0 items-center gap-3 font-sans text-lg font-extrabold tracking-tight lg:text-xl'>
          {merchant.avatar && (
            <img
              src={merchant.avatar}
              alt=''
              loading='lazy'
              className='h-10 w-10 shrink-0 rounded-full object-cover'
            />
          )}
          <span className='truncate'>{merchant.name}</span>
        </h2>
        <Link
          href={`/${merchant.id}`}
          className='inline-flex items-center gap-2 text-sm font-semibold text-brand-500 hover:underline'
        >
          Voir toutes ses annonces
          <FontAwesomeIcon icon={faArrowRight} className='h-3 w-3' />
        </Link>
      </div>
      <PostsGrid posts={posts} priority={priority} />
    </div>
  )
}

/** `priority`: first listings of the page, the first photo is loaded at once. */
function PostsGrid({
  posts,
  priority
}: {
  posts: CarPostListItem[]
  priority: boolean
}) {
  return (
    <ul className='mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
      {posts.map((post, index) => (
        <CarPostCard
          key={post.id}
          post={post}
          priority={priority && index === 0}
        />
      ))}
    </ul>
  )
}

export default async function AutocentralHome() {
  // API unreachable: the home still renders, without the listings.
  const [posts, sellers, auctions, figures] = await Promise.all([
    getFeaturedCarPosts(revalidate).catch(() => []),
    getStarredMerchants(revalidate).catch(() => []),
    getAuctions(revalidate),
    getHomeFigures(revalidate)
  ])

  return (
    <>
      {/* ───────── Le concept : 40 % de l'écran, sans image ─────────
          Fond = dégradés CSS aux rouges du logo (halo bordeaux + touche de
          rouge vif), gardés à droite / en bas pour laisser le titre sur noir. */}
      <section className='relative flex min-h-[40svh] items-center overflow-hidden bg-black'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 bg-[radial-gradient(85%_130%_at_100%_100%,#371211_0%,rgba(55,18,17,0.55)_42%,transparent_72%)]'
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_bottom_right,black_25%,transparent_72%)]'
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl'
        />

        <div className='relative z-10 mx-auto w-[92%] pb-4 pt-[4.25rem] xl:max-w-6xl lg:pb-6 lg:pt-20'>
          {/* The largest size only on tall screens: on a small laptop the
              block must still fit in 40% of the viewport. */}
          <h1 className='max-w-4xl text-balance text-[1.55rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-3xl lg:text-4xl xl:[@media(min-height:860px)]:text-5xl'>
            Les voitures d&apos;occasion de toute la Tunisie,{' '}
            <span className='text-brand-500'>au même endroit.</span>
          </h1>

          <p className='mt-3 max-w-3xl text-pretty text-sm leading-relaxed text-white/75 lg:mt-4 lg:text-base'>
            Autocentral centralise les annonces publiées sur les sites
            d&apos;annonces, pages Facebook et Instagram des vendeurs - dans un
            seul moteur de recherche. Vous cherchez une fois, vous comparez
            tout.
          </p>

          {/* 2 x 2 on phones; one row on desktop, each tile sized to its title. */}
          <ul className='mt-4 grid grid-cols-2 gap-1.5 md:gap-3 lg:mt-5 lg:flex'>
            {highlights(auctions.length > 0).map((item) => (
              <li
                key={item.title}
                className='flex list-none items-center gap-2 rounded-xl bg-white/5 px-2.5 py-2 text-xs font-semibold leading-tight text-white ring-1 ring-white/10 backdrop-blur-sm md:px-4 md:py-2.5 md:text-sm lg:flex-auto'
              >
                <FontAwesomeIcon
                  icon={item.icon}
                  className='h-3.5 w-3.5 shrink-0 text-brand-400 md:h-4 md:w-4'
                />
                {item.title}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FiguresStrip data={figures} />

      {/* ───────── Mis en avant par l'admin (fond blanc) ─────────
          Les annonces étoilées, puis une section par vendeur étoilé. */}
      <section className='bg-white text-ink-950'>
        <div className='mx-auto w-[92%] pb-6 pt-4 xl:max-w-6xl lg:pb-10 lg:pt-5'>
          <div className='flex justify-center gap-2'>
            <AddAdButton
              className={`${actionCls} bg-brand-500 hover:bg-brand-600`}
            />
            <Link
              href='/vendeurs'
              className={`${actionCls} bg-ink-950 hover:bg-ink-800`}
            >
              <FontAwesomeIcon icon={faStore} className='h-4 w-4' />
              Vendeurs partenaires
            </Link>
          </div>

          {/* Only rendered for a logged-in merchant. */}
          <div className='mt-4 flex flex-wrap justify-end gap-2 empty:hidden'>
            <FacebookSyncButton />
            <AddCarButton />
          </div>

          {posts.length > 0 && (
            <div className='mt-4 lg:mt-5'>
              <h2 className='inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.2em] text-brand-500'>
                <FontAwesomeIcon icon={faStar} className='h-4 w-4' />
                Annonces à la une
              </h2>
              <PostsGrid posts={posts} priority />
            </div>
          )}

          {sellers.map((section, index) => (
            <SellerSection
              key={section.merchant.id}
              {...section}
              priority={posts.length === 0 && index === 0}
            />
          ))}

          {/* Fin de page : accès au moteur de recherche */}
          <div className='mt-8 flex justify-center lg:mt-12'>
            <OtherSellersLink />
          </div>
        </div>
      </section>

      {/* ───────── Guide d'achat ───────── */}
      <section className='border-t border-ink-100 bg-ink-50 text-ink-950'>
        <div className='mx-auto flex w-[92%] flex-col items-start gap-5 py-10 xl:max-w-6xl lg:flex-row lg:items-center lg:justify-between lg:py-12'>
          <div className='max-w-xl'>
            <h2 className='inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.2em] text-brand-500'>
              <FontAwesomeIcon icon={faBookOpen} className='h-4 w-4' />
              Guide d&apos;achat
            </h2>
            <p className='mt-3 text-xl font-extrabold tracking-tight lg:text-2xl'>
              Avant d&apos;acheter&nbsp;: quel moteur choisir, quoi vérifier,
              combien ça coûte.
            </p>
          </div>
          <Link
            href='/fiche-technique'
            className='inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-600 lg:text-base'
          >
            Choisir un modèle
            <FontAwesomeIcon icon={faArrowRight} className='h-3.5 w-3.5' />
          </Link>
        </div>
      </section>

      {/* ───────── Véhicules neufs (juste avant le footer) ───────── */}
      <section className='bg-black text-white'>
        <div className='mx-auto flex w-[92%] flex-col items-start gap-6 py-10 xl:max-w-6xl lg:flex-row lg:items-center lg:justify-between lg:py-14'>
          <div className='max-w-xl'>
            <h2 className='inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.2em] text-brand-400'>
              <FontAwesomeIcon icon={faCarSide} className='h-4 w-4' />
              Prix du neuf
            </h2>
            <p className='mt-3 text-xl font-extrabold tracking-tight lg:text-2xl'>
              Toutes les voitures neuves vendues en Tunisie, avec leur prix et
              son évolution.
            </p>
            <ul className='mt-5 flex flex-wrap items-center gap-x-5 gap-y-3'>
              {NEW_CAR_TEASER_MAKES.map(([id, name]) => (
                <li key={id}>
                  <img
                    src={`/car-makes/${id}.svg`}
                    alt={name}
                    loading='lazy'
                    className='h-7 w-14 object-contain brightness-0 invert opacity-60 lg:h-8 lg:w-16'
                  />
                </li>
              ))}
            </ul>
          </div>
          <Link
            href='/neuf'
            className='inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-black transition-colors hover:bg-white/85 lg:text-base'
          >
            Voir les véhicules neufs
            <FontAwesomeIcon icon={faArrowRight} className='h-3.5 w-3.5' />
          </Link>
        </div>
      </section>
    </>
  )
}
