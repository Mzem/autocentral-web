'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faMagnifyingGlass,
  faSpinner,
  faArrowUp,
  faRotateLeft,
  faCalendarDays,
  faGaugeHigh,
  faGasPump,
  faGears,
  faBolt,
  faArrowTrendDown,
  faArrowTrendUp,
  faEquals,
  faClock,
  faLeaf,
  faTag,
  faUserTie,
  faStar
} from '@fortawesome/free-solid-svg-icons'
import {
  CarPostListItem,
  generateCarPostsQueryParams,
  GetCarPostsFilters
} from '../../../api/services/car-posts.service'
import { dotNumber, fromNameToId } from '../../helpers'
import { Fuel, fuelLabel, makesWithLogos } from '../../types'
import RangeSlider from '../RangeSlider'
import FeedAd from '../ads/FeedAd'
import FeedAd2 from '../ads/FeedAd2'
import FeaturedCarPosts from './FeaturedCarPosts'
import CarPostCard from './CarPostCard'

// Realistic slider bounds per criterion; a value at the bound = "no filter".
const YEAR_MIN = 1960
const YEAR_MAX = 2026
const KM_MAX = 400000
const PRICE_MAX = 500000
const CV_MIN = 2
const CV_MAX = 60

// Same centred container as the rest of the site (MainShell) so the white
// content lines up with the other pages; the criteria band stays full-width
// (its background spilling to the edges) with its content aligned.
// Same width as the home showroom / moto grids so car cards match their width.
const CONTAINER = 'mx-auto w-[92%] xl:max-w-6xl'

// The criteria band is white on the /annonces search page and dark on a seller
// page (which sits on the dark shell): one set of classes per tone.
const TONES = {
  light: {
    band: 'border-b border-ink-100 bg-white text-ink-950',
    searchIcon: 'text-ink-400',
    input:
      'border border-ink-200 bg-ink-50 text-ink-950 placeholder-ink-400 focus:border-brand-500 focus:bg-white',
    // Neutral pills: reset button, unselected chips.
    idle: 'bg-ink-100 text-ink-700 hover:bg-ink-200',
    label: 'text-ink-500',
    segmented: 'bg-ink-100',
    segmentedIdle: 'text-ink-600 hover:text-ink-950',
    sliders: 'bg-ink-50 ring-ink-100'
  },
  dark: {
    band: 'bg-black text-white',
    searchIcon: 'text-white/50',
    input:
      'border-none bg-white/10 text-white placeholder-white/50 focus:bg-white/15',
    idle: 'bg-white/10 text-white/75 hover:bg-white/20',
    label: 'text-white/55',
    segmented: 'bg-white/10',
    segmentedIdle: 'text-white/70 hover:text-white',
    sliders: 'bg-white/[0.04] ring-white/10'
  }
} as const
type Tone = (typeof TONES)[keyof typeof TONES]

type SellerType = 'all' | 'pro' | 'private'
type GearboxChoice = 'all' | 'Automatique' | 'Manuelle'

/** Small segmented pill selector. */
function Segmented<T extends string>({
  value,
  onChange,
  options,
  tone
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  tone: Tone
}) {
  return (
    <div className={`inline-flex rounded-lg p-0.5 ${tone.segmented}`}>
      {options.map((o) => (
        <button
          key={o.value}
          type='button'
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
            value === o.value ? 'bg-brand-600 text-white' : tone.segmentedIdle
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// Fuel → icon (electric = bolt, any hybrid = leaf, else pump).
const fuelIcon = (f: string): IconDefinition =>
  f === 'Electrique' ? faBolt : f.includes('Hybrid') ? faLeaf : faGasPump

/** Section header: a brand-tinted icon chip + an uppercase label. */
function SectionLabel({
  icon,
  children,
  tone
}: {
  icon: IconDefinition
  children: React.ReactNode
  tone: Tone
}) {
  return (
    <p
      className={`mb-2 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-wider ${tone.label}`}
    >
      <span className='inline-flex h-5 w-5 items-center justify-center rounded-md bg-brand-500/20 text-brand-500'>
        <FontAwesomeIcon icon={icon} className='h-3 w-3' />
      </span>
      {children}
    </p>
  )
}

export default function CarPostsFeed({
  initialPosts,
  featuredPosts,
  initialFilters,
  isComplete = false
}: {
  initialPosts: CarPostListItem[]
  featuredPosts?: CarPostListItem[]
  initialFilters?: GetCarPostsFilters
  /** `initialPosts` is the whole list: no further page to load. */
  isComplete?: boolean
}) {
  const pathname = usePathname()
  const pathnameSplit = pathname.split('/')
  const id =
    pathnameSplit[1] === 'annonces' && pathnameSplit[2]
      ? pathnameSplit[2]
      : undefined

  const [merchantId] = useState(initialFilters?.merchantId)
  const groupByMake = Boolean(merchantId)
  // On a merchant page the content fills its (already-centred) layout with no
  // extra padding and dark background → light text; the /annonces search uses
  // the centred CONTAINER on a white page → dark text.
  const contentWrap = merchantId ? 'mx-auto w-full' : CONTAINER
  const contentText = merchantId ? 'text-white' : 'text-ink-900'
  const tone: Tone = merchantId ? TONES.dark : TONES.light

  const [posts, setPosts] = useState<CarPostListItem[]>(initialPosts)
  const [loadingPosts, setLoadingPosts] = useState(false)
  // A page-1 (re)search hides the old cards behind a loader instead of leaving
  // them on screen until the new ones silently swap in.
  const [refreshing, setRefreshing] = useState(false)
  // Mobile "back to search" FAB - only once the search bar is scrolled away.
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [hasMore, setHasMore] = useState(
    initialPosts.length !== 0 && !isComplete
  )
  const [, setSelectedPostId] = useState<string | null>(null)

  const [page, setPage] = useState(initialFilters?.page || 1)

  const [fuel, setFuel] = useState(initialFilters?.fuel || [])
  const [maxPrice, setMaxPrice] = useState(initialFilters?.maxPrice)
  const [minPrice, setMinPrice] = useState(initialFilters?.minPrice)
  const [maxKm, setMaxKm] = useState(initialFilters?.maxKm)
  const [minKm, setMinKm] = useState(initialFilters?.minKm)
  const [maxYear, setMaxYear] = useState(initialFilters?.maxYear)
  const [minYear, setMinYear] = useState(initialFilters?.minYear)
  const [maxCV, setMaxCV] = useState(initialFilters?.maxCV)
  const [minCV, setMinCV] = useState(initialFilters?.minCV)
  const [sellerType, setSellerType] = useState<SellerType>(
    initialFilters?.isShop === true
      ? 'pro'
      : initialFilters?.isShop === false
      ? 'private'
      : 'all'
  )
  const [gearbox, setGearbox] = useState<GearboxChoice>(
    (initialFilters?.gearbox as GearboxChoice) || 'all'
  )
  const [firstOwner, setFirstOwner] = useState(
    initialFilters?.firstOwner || false
  )
  const [searchText, setSearchText] = useState<string>(initialFilters?.q || '')

  const [showFilters, setShowFilters] = useState(merchantId ? false : true)
  // A relevance search (make/model/text) surfaces only the last 4 months by
  // default; "broaden" lifts that freshness window. `freshnessLimited` reflects
  // the query that produced the CURRENT results (so the note/button match them).
  const [broaden, setBroaden] = useState(initialFilters?.broaden || false)
  const [freshnessLimited, setFreshnessLimited] = useState(false)

  const searchDivRef = useRef<HTMLDivElement | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const resultsRef = useRef<HTMLDivElement | null>(null)

  function stateToFilters(page: number): GetCarPostsFilters {
    return {
      page,
      merchantId,
      fuel,
      maxPrice,
      minPrice,
      maxKm,
      minKm,
      maxCV,
      minCV,
      maxYear,
      minYear,
      isShop:
        sellerType === 'pro'
          ? true
          : sellerType === 'private'
          ? false
          : undefined,
      gearbox: gearbox === 'all' ? undefined : gearbox,
      firstOwner,
      q: searchText
    }
  }

  const handleSearchTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value
    if (input.length <= 30) setSearchText(input)
  }

  const toggleFuel = (f: Fuel) =>
    setFuel(fuel.includes(f) ? fuel.filter((x) => x !== f) : [...fuel, f])

  // `broadenArg` defaults to the current state so infinite-scroll keeps whatever
  // window the last search used; explicit calls (new search / "broaden") pass it.
  function fetchPosts(page: number, broadenArg: boolean = broaden) {
    setPage(page)
    setLoadingPosts(true)
    if (page === 1) setRefreshing(true)
    const filters = { ...stateToFilters(page), broaden: broadenArg }
    const relevance = !!filters.q && filters.q.trim().length > 0
    const url = '/api/car-posts/' + generateCarPostsQueryParams(filters)
    fetch(url, { cache: 'no-store' })
      .then((res) => res.json())
      .then((newPosts) => {
        // Nothing in the last 4 months for this search (e.g. "gts"): look in
        // every listing right away instead of showing an empty page.
        if (relevance && !broadenArg && page === 1 && newPosts.length === 0) {
          setBroaden(true)
          fetchPosts(1, true)
          return
        }
        if (page === 1) setPosts(newPosts)
        else setPosts([...posts, ...newPosts])
        setHasMore(newPosts.length !== 0)
        setFreshnessLimited(relevance && !broadenArg)
        setLoadingPosts(false)
        setRefreshing(false)
      })
      .catch(() => {
        setLoadingPosts(false)
        setRefreshing(false)
      })
  }

  function handleNewSearch() {
    // A brand-new search resets the freshness window back to "last 4 months".
    setBroaden(false)
    const qp = generateCarPostsQueryParams(stateToFilters(1))
    if (merchantId) {
      // Merchant page keeps the server round-trip (its listings are grouped by make).
      window.location.href = '/' + merchantId + qp
      return
    }
    // /annonces: search in place - update the URL, scroll to results, show the
    // loader and disable the button while it fetches (no full reload).
    window.history.replaceState(null, '', '/annonces' + qp)
    requestAnimationFrame(() =>
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    )
    fetchPosts(1, false)
  }

  // "Élargir" - re-run the same search without the 4-month freshness window.
  function broadenSearch() {
    setBroaden(true)
    fetchPosts(1, true)
  }

  const scrollToSearch = () => {
    setShowFilters(true)
    if (searchDivRef.current) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (id) setSelectedPostId(id)
  }, [id, initialPosts])

  // Show the mobile "back to search" FAB only once the search bar has scrolled
  // out of view above the viewport.
  useEffect(() => {
    const el = searchDivRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowScrollTop(!entry.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!hasMore || loadingPosts) return
    const el = loadMoreRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) fetchPosts(page + 1)
      },
      { rootMargin: '600px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loadingPosts, page, posts])

  return (
    <>
      <div
        ref={searchDivRef}
        className={`w-full py-3 text-left lg:py-4 ${tone.band}`}
      >
        <div className={`${contentWrap} flex flex-col`}>
          <div className='flex flex-row items-stretch gap-2'>
            <div className='relative flex-1'>
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                aria-hidden='true'
                className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${tone.searchIcon}`}
              />
              <input
                readOnly={!showFilters}
                type='text'
                value={searchText}
                aria-label='Recherche par mot-clé'
                onClick={(e) => {
                  // @ts-expect-error blur to avoid keyboard when only opening filters
                  if (!showFilters) e.target.blur()
                  setShowFilters(true)
                }}
                onChange={handleSearchTextChange}
                onKeyDown={(e) => e.key === 'Enter' && handleNewSearch()}
                placeholder={'Rechercher une voiture...'}
                className={`w-full rounded-xl py-2.5 pl-10 pr-3 text-base outline-none transition-colors focus:!rounded-xl lg:text-lg ${tone.input}`}
              />
            </div>

            <button
              aria-label='Lancer la recherche'
              disabled={loadingPosts}
              className='inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors duration-200 hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60'
              onClick={() => {
                if (!showFilters) setShowFilters(true)
                else handleNewSearch()
              }}
            >
              <FontAwesomeIcon
                icon={loadingPosts ? faSpinner : faMagnifyingGlass}
                aria-hidden='true'
                className={`h-5 w-5 ${loadingPosts ? 'animate-spin' : ''}`}
              />
              <span className='hidden md:inline'>Rechercher</span>
            </button>
            <button
              aria-label='Réinitialiser les filtres'
              className={`inline-flex shrink-0 items-center justify-center rounded-xl p-2.5 px-3.5 transition-colors duration-200 ${tone.idle}`}
              onClick={() => {
                window.location.href = merchantId
                  ? `/${merchantId}`
                  : '/annonces'
              }}
            >
              <FontAwesomeIcon
                icon={faRotateLeft}
                aria-hidden='true'
                className='h-5 w-5'
              />
            </button>
          </div>

          {showFilters && (
            <div className='mt-4 space-y-5 text-sm'>
              {/* Carburant - chips */}
              <div>
                <SectionLabel icon={faGasPump} tone={tone}>
                  Carburant
                </SectionLabel>
                <div className='flex flex-wrap gap-2'>
                  {(Object.values(Fuel) as Fuel[]).map((f) => {
                    const active = fuel.includes(f)
                    return (
                      <button
                        key={f}
                        type='button'
                        onClick={() => toggleFuel(f)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                            : tone.idle
                        }`}
                      >
                        <FontAwesomeIcon
                          icon={fuelIcon(f)}
                          className='h-3 w-3'
                        />
                        {fuelLabel(f)}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Boîte / Vendeur / Première main */}
              <div className='flex flex-wrap items-start gap-x-6 gap-y-4'>
                <div>
                  <SectionLabel icon={faGears} tone={tone}>
                    Boîte
                  </SectionLabel>
                  <Segmented
                    tone={tone}
                    value={gearbox}
                    onChange={setGearbox}
                    options={[
                      { value: 'all', label: 'Toutes' },
                      { value: 'Automatique', label: 'Auto' },
                      { value: 'Manuelle', label: 'Manuelle' }
                    ]}
                  />
                </div>
                {!merchantId && (
                  <div>
                    <SectionLabel icon={faUserTie} tone={tone}>
                      Vendeur
                    </SectionLabel>
                    <Segmented
                      tone={tone}
                      value={sellerType}
                      onChange={setSellerType}
                      options={[
                        { value: 'all', label: 'Tous' },
                        { value: 'pro', label: 'Pro' },
                        { value: 'private', label: 'Particulier' }
                      ]}
                    />
                  </div>
                )}
                <div>
                  <SectionLabel icon={faStar} tone={tone}>
                    Historique
                  </SectionLabel>
                  <button
                    type='button'
                    onClick={() => setFirstOwner(!firstOwner)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      firstOwner
                        ? 'bg-gold-400 text-ink-950 shadow-sm'
                        : tone.idle
                    }`}
                  >
                    <FontAwesomeIcon icon={faStar} className='h-3 w-3' />
                    Première main
                  </button>
                </div>
              </div>

              {/* Sliders réalistes - 1 par ligne en mobile */}
              <div
                className={`grid grid-cols-1 gap-x-8 gap-y-5 rounded-2xl p-4 ring-1 md:grid-cols-2 ${tone.sliders}`}
              >
                <RangeSlider
                  light={!merchantId}
                  label='Année'
                  icon={faCalendarDays}
                  min={YEAR_MIN}
                  max={YEAR_MAX}
                  step={1}
                  valueMin={minYear ?? YEAR_MIN}
                  valueMax={maxYear ?? YEAR_MAX}
                  onChange={(lo, hi) => {
                    setMinYear(lo <= YEAR_MIN ? undefined : lo)
                    setMaxYear(hi >= YEAR_MAX ? undefined : hi)
                  }}
                />
                <RangeSlider
                  light={!merchantId}
                  label='Kilométrage'
                  icon={faGaugeHigh}
                  unit='km'
                  min={0}
                  max={KM_MAX}
                  step={5000}
                  valueMin={minKm ?? 0}
                  valueMax={maxKm ?? KM_MAX}
                  format={(n) => dotNumber(n) ?? `${n}`}
                  onChange={(lo, hi) => {
                    setMinKm(lo <= 0 ? undefined : lo)
                    setMaxKm(hi >= KM_MAX ? undefined : hi)
                  }}
                />
                <RangeSlider
                  light={!merchantId}
                  label='Prix'
                  icon={faTag}
                  unit='DT'
                  min={0}
                  max={PRICE_MAX}
                  step={5000}
                  valueMin={minPrice ?? 0}
                  valueMax={maxPrice ?? PRICE_MAX}
                  format={(n) => dotNumber(n) ?? `${n}`}
                  onChange={(lo, hi) => {
                    setMinPrice(lo <= 0 ? undefined : lo)
                    setMaxPrice(hi >= PRICE_MAX ? undefined : hi)
                  }}
                />
                <RangeSlider
                  light={!merchantId}
                  label='Puissance'
                  icon={faBolt}
                  unit='cv'
                  min={CV_MIN}
                  max={CV_MAX}
                  step={1}
                  valueMin={minCV ?? CV_MIN}
                  valueMax={maxCV ?? CV_MAX}
                  onChange={(lo, hi) => {
                    setMinCV(lo <= CV_MIN ? undefined : lo)
                    setMaxCV(hi >= CV_MAX ? undefined : hi)
                  }}
                />
              </div>

              <button
                onClick={() => handleNewSearch()}
                disabled={loadingPosts}
                className='mx-auto mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 p-2 font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60'
              >
                {loadingPosts && (
                  <FontAwesomeIcon
                    icon={faSpinner}
                    className='h-4 w-4 animate-spin'
                  />
                )}
                Rechercher
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={resultsRef}
        className={`${contentWrap} my-4 flex scroll-mt-20 items-center gap-2`}
      >
        <FontAwesomeIcon
          icon={faArrowTrendDown}
          className='h-4 w-4 text-success'
        />
        <FontAwesomeIcon icon={faEquals} className='h-4 w-4 text-ink-400' />
        <FontAwesomeIcon
          icon={faArrowTrendUp}
          className='h-4 w-4 text-danger'
        />
        <span
          className={`text-xs italic lg:text-base ${
            merchantId ? 'text-white/70' : 'text-ink-600'
          }`}
        >
          Prix par rapport à la moyenne du marché
        </span>
      </div>

      {!merchantId && freshnessLimited && (
        <div
          className={`${contentWrap} mb-3 flex flex-col gap-2 rounded-xl bg-brand-500/5 p-3 ring-1 ring-brand-500/15 sm:flex-row sm:items-center sm:justify-between`}
        >
          <p className='flex items-center gap-2 text-xs text-ink-600 lg:text-sm'>
            <FontAwesomeIcon
              icon={faClock}
              className='h-4 w-4 shrink-0 text-brand-500'
            />
            Résultats des 4 derniers mois pour cette recherche.
          </p>
          <button
            type='button'
            onClick={broadenSearch}
            disabled={loadingPosts}
            className='inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60 lg:text-sm'
          >
            {loadingPosts && (
              <FontAwesomeIcon
                icon={faSpinner}
                className='h-3.5 w-3.5 animate-spin'
              />
            )}
            Élargir à toutes les annonces
          </button>
        </div>
      )}

      <div className={`${contentWrap} ${contentText}`}>
        {/* New search in progress: a clear loader replaces the previous cards
            instead of leaving them on screen until they silently swap. */}
        {refreshing && (
          <div className='flex flex-col items-center justify-center py-24 text-ink-500'>
            <FontAwesomeIcon
              icon={faSpinner}
              className='h-9 w-9 animate-spin text-brand-500'
            />
            <p className='mt-4 text-sm font-medium'>Chargement des annonces…</p>
          </div>
        )}

        {!refreshing && featuredPosts && featuredPosts.length > 0 && (
          <>
            <FeaturedCarPosts
              posts={featuredPosts}
              onSelect={(postId) => {
                setSelectedPostId(postId)
                window.history.pushState(null, '', `/annonces/${postId}`)
              }}
            />
            <div className='mx-auto mt-2 w-full rounded'>
              <FeedAd />
            </div>
          </>
        )}

        {!refreshing && !groupByMake && (
          <ul className='mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {posts.map((post, index) => (
              <React.Fragment key={post.id}>
                <CarPostCard post={post} />
                {index === 5 && (
                  <li className='col-span-full list-none'>
                    <FeedAd2 />
                  </li>
                )}
              </React.Fragment>
            ))}
          </ul>
        )}

        {!refreshing && groupByMake && (
          <>
            <div className='mx-auto mt-2 w-full rounded'>
              <FeedAd />
            </div>
            {posts
              .reduce(
                (
                  acc: Array<{ make: string; posts: CarPostListItem[] }>,
                  post: CarPostListItem
                ) => {
                  const existingMake = acc.find(
                    (group) => group.make === post.make
                  )
                  if (existingMake) existingMake.posts.push(post)
                  else acc.push({ make: post.make, posts: [post] })
                  return acc
                },
                []
              )
              // Marques triées par ordre alphabétique.
              .sort((a, b) => (a.make ?? '').localeCompare(b.make ?? ''))
              .map((postsByMake) => (
                <div key={postsByMake.make}>
                  <div className='mt-6 flex items-center space-x-1 lg:space-x-2'>
                    {makesWithLogos.includes(
                      fromNameToId(postsByMake.make)
                    ) && (
                      <img
                        src={`/car-makes/${fromNameToId(postsByMake.make)}.svg`}
                        alt={postsByMake.make}
                        // The BMW roundel becomes an unreadable white blob when
                        // silhouetted (brightness-0 invert), so keep its real
                        // colours on a small white chip.
                        className={`h-8 object-contain ${
                          fromNameToId(postsByMake.make) === 'bmw'
                            ? 'rounded-full bg-white p-0.5'
                            : 'opacity-80 brightness-0 invert'
                        }`}
                      />
                    )}
                    <h2>{postsByMake.make ?? ''}</h2>
                  </div>
                  <ul className='mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                    {postsByMake.posts.map((post) => (
                      <CarPostCard key={post.id} post={post} />
                    ))}
                  </ul>
                </div>
              ))}
          </>
        )}

        {loadingPosts && !refreshing && (
          <button className='mt-10 w-full bg-black p-1 text-center text-lg text-white shadow-lg lg:text-xl'>
            Chargement des annonces...
          </button>
        )}
        {!hasMore && !loadingPosts && (
          <>
            <p className='mt-12 text-center text-lg lg:text-xl'>
              {posts.length > 0 ? 'Fin des résultats.' : 'Aucun résultat.'}
            </p>
            {posts.length === 0 && (
              <div className='mx-auto mt-2 w-full rounded'>
                <FeedAd2 />
              </div>
            )}
          </>
        )}

        <div ref={loadMoreRef} className='h-1 w-full' />
        {hasMore && !loadingPosts && (
          <button
            className='mt-10 w-full rounded-xl bg-ink-500 p-1 text-center text-lg font-medium text-white shadow-lg lg:text-xl'
            onClick={() => fetchPosts(page + 1)}
          >
            Charger plus d&apos;annonces +
          </button>
        )}

        {/* Mobile only: round FAB fixed at the bottom, back to the search bar.
            Appears only once the search bar is scrolled away, as an up-arrow. */}
        {showScrollTop && (
          <button
            onClick={scrollToSearch}
            aria-label='Revenir à la recherche'
            className='fixed bottom-6 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-xl shadow-brand-600/30 ring-4 ring-brand-600/20 transition hover:bg-brand-500 md:hidden'
          >
            <FontAwesomeIcon icon={faArrowUp} className='h-6 w-6' />
          </button>
        )}
      </div>
    </>
  )
}
