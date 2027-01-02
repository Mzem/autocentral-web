'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import {
  contacts,
  type LeadCounts,
  type LeadStats,
  type SellerStats
} from '../../_lib/leadStats'
import { isPartnerSeller } from '../../_lib/site'
import { useMerchantKey } from '../../_lib/useMerchantKey'

const PERIODS = [
  { days: 1, label: 'Dernières 24h' },
  { days: 7, label: '7 jours' },
  { days: 30, label: '30 jours' },
  { days: 90, label: '90 jours' }
]
const SEARCH_DELAY_MS = 300
/** Rows shown before "Afficher plus" (sorting always covers all of them). */
const PAGE_SIZE = 50

const COLUMNS: { label: string; value: (c: LeadCounts) => number }[] = [
  { label: 'Vues', value: (c) => c.view },
  { label: 'Appels', value: (c) => c.call },
  { label: 'WhatsApp', value: (c) => c.whatsapp },
  { label: 'Vers la source', value: (c) => c.source },
  { label: 'Total contacts', value: contacts }
]
const TOTAL_COLUMN = COLUMNS.length - 1
/** Index of the first column (name, title or day) in the sort state. */
const HEAD_COLUMN = -1

type Sort = { column: number; desc: boolean }

function SortHeader({
  label,
  column,
  sort,
  onSort
}: {
  label: string
  column: number
  sort: Sort
  onSort: (column: number) => void
}) {
  const active = sort.column === column
  const left = column === HEAD_COLUMN
  return (
    <th
      aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : 'none'}
      className={`font-medium ${left ? 'text-left' : 'text-right'}`}
    >
      <button
        type='button'
        onClick={() => onSort(column)}
        className={`w-full whitespace-nowrap px-3 py-2 hover:text-white ${
          left ? 'text-left' : 'text-right'
        } ${active ? 'text-white' : ''}`}
      >
        {label}
        <span
          aria-hidden
          className={`ml-1 inline-block w-3 text-center ${
            active ? '' : 'opacity-40'
          }`}
        >
          {active ? (sort.desc ? '↓' : '↑') : '↕'}
        </span>
      </button>
    </th>
  )
}

function Table<T extends LeadCounts>({
  title,
  head,
  rows,
  rowKey,
  text,
  cell,
  initialSort = { column: TOTAL_COLUMN, desc: true }
}: {
  title: string
  head: string
  rows: T[]
  rowKey: (row: T) => string
  /** Value the first column is sorted on. */
  text: (row: T) => string
  cell: (row: T) => ReactNode
  initialSort?: Sort
}) {
  const [sort, setSort] = useState<Sort>(initialSort)
  const [limit, setLimit] = useState(PAGE_SIZE)

  // Figures start with the highest, names with A.
  const sortBy = (column: number) =>
    setSort((s) => ({
      column,
      desc: s.column === column ? !s.desc : column !== HEAD_COLUMN
    }))

  const sorted = [...rows].sort((a, b) => {
    const order =
      sort.column === HEAD_COLUMN
        ? text(a).localeCompare(text(b), 'fr', { numeric: true })
        : COLUMNS[sort.column].value(a) - COLUMNS[sort.column].value(b)
    return sort.desc ? -order : order
  })

  return (
    <section className='mt-10'>
      <h2 className='mb-3 text-lg font-bold'>{title}</h2>
      <div className='overflow-x-auto rounded-lg ring-1 ring-white/10'>
        <table className='w-full text-sm tabular-nums'>
          <thead className='bg-white/5 text-xs text-white/60'>
            <tr>
              <SortHeader
                label={head}
                column={HEAD_COLUMN}
                sort={sort}
                onSort={sortBy}
              />
              {COLUMNS.map((c, i) => (
                <SortHeader
                  key={c.label}
                  label={c.label}
                  column={i}
                  sort={sort}
                  onSort={sortBy}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, limit).map((row) => (
              <tr key={rowKey(row)} className='border-t border-white/10'>
                <td className='min-w-[10rem] px-3 py-2'>{cell(row)}</td>
                {COLUMNS.map((c) => (
                  <td key={c.label} className='px-3 py-2 text-right'>
                    {c.value(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <button
          type='button'
          onClick={() => setLimit(limit + PAGE_SIZE)}
          className='mt-3 text-sm underline'
        >
          Afficher plus ({rows.length - limit})
        </button>
      )}
    </section>
  )
}

function NewTabLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener'
      className='font-semibold underline'
    >
      {children}
    </a>
  )
}

/** "FB" = really connected its Facebook Page; star = starred on /vendeurs. */
function SellerTags({ seller }: { seller: SellerStats }) {
  return (
    <span className='ml-2 inline-flex shrink-0 items-center gap-1.5'>
      {seller.isConnected && (
        <span
          title='Page Facebook connectée'
          className='rounded bg-[#1877f2] px-1.5 py-0.5 text-[0.65rem] font-bold leading-none text-white'
        >
          FB
        </span>
      )}
      {seller.isStarred && (
        <span title='Vendeur étoilé' className='text-[#facc15]'>
          <FontAwesomeIcon icon={faStar} className='h-3.5 w-3.5' />
          <span className='sr-only'>Vendeur étoilé</span>
        </span>
      )}
    </span>
  )
}

/**
 * Views and contact clicks per seller. An account sees its own sellers; the
 * super admin (`tunisian-cars`) sees every seller (the private ones as a single
 * line, "Vendeurs particuliers") and can search them by name, which filters every figure of the page. Ticking a seller fills
 * the search with it and hides the others until it is unticked.
 */
export default function LeadStatsView() {
  const { key, ready } = useMerchantKey()
  const [days, setDays] = useState(PERIODS[0].days)
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<SellerStats>()
  const [stats, setStats] = useState<LeadStats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSearch(draft.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [draft])

  useEffect(() => {
    if (!key) return
    let active = true
    setError('')
    fetch('/api/admin/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authKey: key,
        days,
        search,
        merchantId: selected?.merchantId
      })
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        const loaded: LeadStats = await res.json()
        if (active) setStats(loaded)
      })
      .catch((e: Error) => {
        if (!active) return
        setStats(null)
        setError(
          e.message === '401'
            ? 'Session refusée, reconnectez-vous.'
            : 'Impossible de charger les statistiques.'
        )
      })
    return () => {
      active = false
    }
  }, [key, days, search, selected?.merchantId])

  const filter = selected?.name ?? search
  // The ticked seller keeps its row, even without activity on the period:
  // unticking it brings the others back.
  const sellers = !selected
    ? stats?.merchants ?? []
    : [
        stats?.merchants.find((m) => m.merchantId === selected.merchantId) ?? {
          ...selected,
          view: 0,
          call: 0,
          whatsapp: 0,
          source: 0
        }
      ]

  return (
    <div className='mx-auto w-[92%] pb-16 pt-20 text-white xl:max-w-6xl'>
      {key && (stats?.allSellers || draft || selected) && (
        <input
          type='search'
          value={selected ? selected.name : draft}
          onChange={(e) => {
            setSelected(undefined)
            setDraft(e.target.value)
          }}
          maxLength={100}
          aria-label='Rechercher un vendeur'
          placeholder='Rechercher un vendeur'
          className='mb-6 w-full max-w-md rounded-lg bg-white/10 px-3 py-2 text-base placeholder:text-white/50 sm:text-sm'
        />
      )}
      <h1 className='text-2xl font-extrabold'>Vues et contacts</h1>
      <p className='mt-1 max-w-2xl text-sm text-white/60'>
        Une même personne compte une seule fois par jour, par annonce et par
        bouton.
        <br />
        Un clic sur « Appeler » ne garantit pas que l&apos;appel a eu lieu.
      </p>

      <div className='mt-5 flex flex-wrap items-center gap-2'>
        {PERIODS.map((p) => (
          <button
            key={p.days}
            type='button'
            aria-pressed={days === p.days}
            onClick={() => setDays(p.days)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              days === p.days ? 'bg-white text-black' : 'bg-white/10'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {ready && !key && (
        <p className='mt-4 text-sm text-white/70'>
          <Link href='/login' className='underline'>
            Connectez-vous
          </Link>{' '}
          pour voir les statistiques.
        </p>
      )}
      {error && (
        <p role='alert' className='mt-4 text-sm font-medium text-danger'>
          {error}
        </p>
      )}

      {key && stats && (
        <>
          <dl className='mt-6 grid grid-cols-2 gap-3 md:grid-cols-5'>
            {COLUMNS.map((c) => (
              <div key={c.label} className='rounded-lg bg-white/5 p-4'>
                <dt className='text-xs text-white/60'>{c.label}</dt>
                <dd className='mt-1 text-2xl font-extrabold tabular-nums'>
                  {c.value(stats.totals)}
                </dd>
              </div>
            ))}
          </dl>

          {sellers.length > 0 && (
            <Table
              title='Par vendeur'
              head='Vendeur'
              rows={sellers}
              rowKey={(r) => r.merchantId}
              text={(r) => r.name}
              cell={(r) => (
                <div className='flex items-center'>
                  {stats.allSellers && (
                    <label className='-my-2 -ml-3 cursor-pointer py-2 pl-3 pr-3'>
                      <input
                        type='checkbox'
                        checked={selected?.merchantId === r.merchantId}
                        onChange={(e) =>
                          setSelected(e.target.checked ? r : undefined)
                        }
                        aria-label={`Sélectionner ${r.name}`}
                        className='block h-4 w-4 cursor-pointer accent-brand-600'
                      />
                    </label>
                  )}
                  {isPartnerSeller({ ...r, id: r.merchantId }) ? (
                    <NewTabLink href={`/${r.merchantId}`}>{r.name}</NewTabLink>
                  ) : (
                    <span className='font-semibold'>{r.name}</span>
                  )}
                  {stats.allSellers && <SellerTags seller={r} />}
                </div>
              )}
            />
          )}
          {stats.days.length === 0 ? (
            <p className='mt-8 text-sm text-white/60'>
              {filter
                ? `Rien d'enregistré sur cette période pour « ${filter} ».`
                : "Rien d'enregistré sur cette période."}
            </p>
          ) : (
            <>
              <Table
                title='Par annonce'
                head='Annonce'
                rows={stats.posts}
                rowKey={(r) => r.postId}
                text={(r) => r.title}
                cell={(r) => (
                  <NewTabLink href={`/annonces/${r.postId}`}>
                    {r.title}
                  </NewTabLink>
                )}
              />
              <Table
                title='Par jour'
                head='Jour'
                rows={stats.days}
                rowKey={(r) => r.day}
                text={(r) => r.day}
                cell={(r) => r.day.split('-').reverse().join('/')}
                initialSort={{ column: HEAD_COLUMN, desc: true }}
              />
            </>
          )}
        </>
      )}
    </div>
  )
}
