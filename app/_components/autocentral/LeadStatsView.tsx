'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { contacts, type LeadCounts, type LeadStats } from '../../_lib/leadStats'
import { useMerchantKey } from '../../_lib/useMerchantKey'

const PERIODS = [7, 30, 90]

const COLUMNS: { label: string; value: (c: LeadCounts) => number }[] = [
  { label: 'Vues', value: (c) => c.view },
  { label: 'Appels', value: (c) => c.call },
  { label: 'WhatsApp', value: (c) => c.whatsapp },
  { label: 'Vers la source', value: (c) => c.source },
  { label: 'Total contacts', value: contacts }
]

function Table<T extends LeadCounts>({
  title,
  head,
  rows,
  rowKey,
  cell
}: {
  title: string
  head: string
  rows: T[]
  rowKey: (row: T) => string
  cell: (row: T) => ReactNode
}) {
  return (
    <section className='mt-10'>
      <h2 className='mb-3 text-lg font-bold'>{title}</h2>
      <div className='overflow-x-auto rounded-lg ring-1 ring-white/10'>
        <table className='w-full text-sm tabular-nums'>
          <thead className='bg-white/5 text-xs text-white/60'>
            <tr>
              <th className='px-3 py-2 text-left font-medium'>{head}</th>
              {COLUMNS.map((c) => (
                <th
                  key={c.label}
                  className='whitespace-nowrap px-3 py-2 text-right font-medium'
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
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
    </section>
  )
}

/**
 * Views and contact clicks per seller. A merchant account sees its own sellers;
 * the owner key (AUTH_KEYS of the API) unlocks all of them. That key is kept in
 * memory only: it is asked again after a reload.
 */
export default function LeadStatsView() {
  const { key, ready } = useMerchantKey()
  const [ownerKey, setOwnerKey] = useState('')
  const [draft, setDraft] = useState('')
  const [days, setDays] = useState(30)
  const [merchant, setMerchant] = useState<{ id: string; name: string }>()
  const [stats, setStats] = useState<LeadStats | null>(null)
  const [error, setError] = useState('')

  const authKey = ownerKey || key

  useEffect(() => {
    if (!authKey) return
    let active = true
    setError('')
    fetch('/api/admin/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authKey, days, merchantId: merchant?.id })
    })
      .then(async (res) => {
        if (!active) return
        if (res.ok) {
          setStats(await res.json())
          return
        }
        setStats(null)
        setError(
          res.status === 401
            ? 'Clé refusée.'
            : 'Impossible de charger les statistiques.'
        )
      })
      .catch(() => {
        if (active) setError('Impossible de charger les statistiques.')
      })
    return () => {
      active = false
    }
  }, [authKey, days, merchant])

  const submitKey = (e: FormEvent) => {
    e.preventDefault()
    setMerchant(undefined)
    setOwnerKey(draft.trim())
    setDraft('')
  }

  return (
    <div className='mx-auto w-[92%] pb-16 pt-20 text-white xl:max-w-6xl'>
      <h1 className='text-2xl font-extrabold'>
        {merchant ? merchant.name : 'Vues et contacts'}
      </h1>
      <p className='mt-1 max-w-2xl text-sm text-white/60'>
        Une même personne compte une seule fois par jour, par annonce et par
        bouton. Un clic sur « Appeler » ne garantit pas que l&apos;appel a eu
        lieu.
      </p>

      <div className='mt-5 flex flex-wrap items-center gap-2'>
        {PERIODS.map((p) => (
          <button
            key={p}
            type='button'
            aria-pressed={days === p}
            onClick={() => setDays(p)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              days === p ? 'bg-white text-black' : 'bg-white/10'
            }`}
          >
            {p} jours
          </button>
        ))}
        {merchant && (
          <button
            type='button'
            onClick={() => setMerchant(undefined)}
            className='px-2 text-sm underline'
          >
            Tous les vendeurs
          </button>
        )}
      </div>

      {ready && !ownerKey && (
        <form onSubmit={submitKey} className='mt-4 flex max-w-md gap-2'>
          <input
            type='password'
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label='Clé propriétaire'
            placeholder='Clé propriétaire (tous les vendeurs)'
            autoComplete='off'
            className='min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/50'
          />
          <button
            type='submit'
            disabled={!draft.trim()}
            className='rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold disabled:opacity-50'
          >
            Afficher
          </button>
        </form>
      )}
      {ready && !authKey && (
        <p className='mt-4 text-sm text-white/70'>
          <Link href='/login' className='underline'>
            Connectez-vous
          </Link>{' '}
          pour voir vos annonces.
        </p>
      )}
      {error && (
        <p role='alert' className='mt-4 text-sm font-medium text-danger'>
          {error}{' '}
          {ownerKey && (
            <button
              type='button'
              onClick={() => setOwnerKey('')}
              className='underline'
            >
              Changer de clé
            </button>
          )}
        </p>
      )}

      {authKey && stats && (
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

          {stats.days.length === 0 ? (
            <p className='mt-8 text-sm text-white/60'>
              Rien d&apos;enregistré sur cette période.
            </p>
          ) : (
            <>
              {!merchant && (
                <Table
                  title='Par vendeur'
                  head='Vendeur'
                  rows={stats.merchants}
                  rowKey={(r) => r.merchantId}
                  cell={(r) => (
                    <button
                      type='button'
                      onClick={() =>
                        setMerchant({ id: r.merchantId, name: r.name })
                      }
                      className='text-left font-semibold underline'
                    >
                      {r.name}
                    </button>
                  )}
                />
              )}
              <Table
                title='Annonces les plus contactées'
                head='Annonce'
                rows={stats.posts}
                rowKey={(r) => r.postId}
                cell={(r) => r.title}
              />
              <Table
                title='Par jour'
                head='Jour'
                rows={stats.days}
                rowKey={(r) => r.day}
                cell={(r) => r.day.split('-').reverse().join('/')}
              />
            </>
          )}
        </>
      )}
    </div>
  )
}
