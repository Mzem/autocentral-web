'use client'

import { useEffect, useMemo, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpRightFromSquare,
  faChevronDown
} from '@fortawesome/free-solid-svg-icons'
import {
  sharpImage,
  type NewCarVersion
} from '../../../api/services/new-cars.service'
import { dotNumber } from '../../helpers'
import PriceHistoryChart from './PriceHistoryChart'
import { DiscontinuedBadge } from './NewCarBadges'

/** "2019 – 2022" from a version's dated prices. */
function soldYears(version: NewCarVersion): string | null {
  if (version.prices.length === 0) return null
  const years = version.prices.map((p) => Number(p.date.slice(0, 4)))
  const first = Math.min(...years)
  const last = Math.max(...years)
  return first === last ? `${first}` : `${first} – ${last}`
}

function keySpecs(version: NewCarVersion): string[] {
  return [
    version.fuel,
    version.gearbox,
    version.cv ? `${version.cv} CV` : null,
    version.hp ? `${version.hp} ch` : null,
    version.cc ? `${(version.cc / 1000).toFixed(1)} L` : null,
    version.transmission,
    version.body,
    version.doors ? `${version.doors} portes` : null,
    version.seats ? `${version.seats} places` : null
  ].filter((value): value is string => Boolean(value))
}

/**
 * Versions of a model: a list to pick one (price, availability), then the
 * picked version's key specs, price history and full spec sheet. The version
 * can be preselected with ?v=<id> (link from a used listing).
 */
export default function NewCarVersions({
  versions,
  initialVersionId
}: {
  versions: NewCarVersion[]
  initialVersionId?: string
}) {
  const [selectedId, setSelectedId] = useState(
    versions.find((v) => v.id === initialVersionId)?.id ?? versions[0]?.id
  )
  const [showAllSpecs, setShowAllSpecs] = useState(false)
  const selected = useMemo(
    () => versions.find((v) => v.id === selectedId),
    [versions, selectedId]
  )

  // Coming from a listing: bring the matched version into view.
  useEffect(() => {
    if (initialVersionId)
      document
        .getElementById('version-detail')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [initialVersionId])

  if (!selected) return null
  const onSale = versions.filter((v) => v.isAvailable)
  const past = versions.filter((v) => !v.isAvailable)

  const VersionButton = ({ version }: { version: NewCarVersion }) => {
    const active = version.id === selectedId
    return (
      <button
        type='button'
        onClick={() => {
          setSelectedId(version.id)
          setShowAllSpecs(false)
        }}
        aria-pressed={active}
        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition-colors ${
          active
            ? 'bg-ink-950 text-white'
            : 'bg-ink-50 text-ink-900 hover:bg-ink-100'
        }`}
      >
        <span className='flex flex-col items-start gap-1'>
          <span className='font-semibold leading-tight'>{version.name}</span>
          {!version.isAvailable && (
            <span className='flex items-center gap-1.5'>
              <DiscontinuedBadge tone={active ? 'dark' : 'light'} />
              {soldYears(version) && (
                <span
                  className={`text-[0.7rem] ${
                    active ? 'text-white/60' : 'text-ink-500'
                  }`}
                >
                  {soldYears(version)}
                </span>
              )}
            </span>
          )}
        </span>
        <span
          className={`shrink-0 font-bold ${
            active ? 'text-white' : 'text-ink-950'
          }`}
        >
          {version.price ? `${dotNumber(version.price)} DT` : '-'}
        </span>
      </button>
    )
  }

  return (
    <div className='grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'>
      <div>
        {onSale.length > 0 && (
          <>
            <h2 className='text-lg font-extrabold tracking-tight'>
              Versions en vente ({onSale.length})
            </h2>
            <ul className='mt-3 flex flex-col gap-2'>
              {onSale.map((version) => (
                <li key={version.id}>
                  <VersionButton version={version} />
                </li>
              ))}
            </ul>
          </>
        )}
        {past.length > 0 && (
          <>
            <h3
              className={`flex items-center gap-2 text-lg font-extrabold tracking-tight ${
                onSale.length > 0 ? 'mt-8' : ''
              }`}
            >
              Anciennes versions ({past.length})
            </h3>
            <p className='mt-1 text-xs text-ink-500'>
              Plus vendues neuves : derniers prix connus et historique.
            </p>
            <ul className='mt-3 flex flex-col gap-2'>
              {past.map((version) => (
                <li key={version.id}>
                  <VersionButton version={version} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div id='version-detail' className='scroll-mt-24'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start'>
          {selected.image && (
            <img
              src={sharpImage(selected.image)}
              alt=''
              className='w-full max-w-[14rem] shrink-0 self-center object-contain sm:self-start'
            />
          )}
          <div>
            <h2 className='text-xl font-extrabold leading-tight tracking-tight'>
              {selected.name}
            </h2>
            {!selected.isAvailable && (
              <p className='mt-1.5 flex items-center gap-2'>
                <DiscontinuedBadge tone='light' />
                {soldYears(selected) && (
                  <span className='text-xs text-ink-500'>
                    Vendue neuve {soldYears(selected)}
                  </span>
                )}
              </p>
            )}
            <p className='mt-1 text-2xl font-black text-brand-600'>
              {selected.price
                ? `${dotNumber(selected.price)} DT`
                : 'Prix sur demande'}
            </p>
            <p className='text-xs text-ink-500'>
              {selected.isAvailable
                ? 'Prix neuf TTC actuel'
                : 'Dernier prix neuf connu (plus commercialisée)'}
            </p>
            <ul className='mt-3 flex flex-wrap gap-1.5'>
              {keySpecs(selected).map((spec) => (
                <li
                  key={spec}
                  className='rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-700 ring-1 ring-ink-100'
                >
                  {spec}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <h3 className='mt-8 text-base font-extrabold'>
          Évolution du prix neuf
        </h3>
        {selected.prices.length > 0 ? (
          <div className='mt-3'>
            <PriceHistoryChart
              points={selected.prices}
              ongoing={selected.isAvailable}
            />
          </div>
        ) : (
          <p className='mt-2 text-sm text-ink-500'>
            Pas encore d&apos;historique pour cette version.
          </p>
        )}

        {selected.specs && Object.keys(selected.specs).length > 0 && (
          <>
            <button
              type='button'
              onClick={() => setShowAllSpecs(!showAllSpecs)}
              aria-expanded={showAllSpecs}
              className='mt-8 inline-flex items-center gap-2 text-base font-extrabold'
            >
              Fiche technique complète
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`h-3.5 w-3.5 transition-transform ${
                  showAllSpecs ? 'rotate-180' : ''
                }`}
              />
            </button>
            {showAllSpecs && (
              <div className='mt-3 grid gap-5 sm:grid-cols-2'>
                {Object.entries(selected.specs).map(([group, rows]) => (
                  <div key={group}>
                    <h4 className='text-[0.7rem] font-bold uppercase tracking-wide text-ink-500'>
                      {group}
                    </h4>
                    <dl className='mt-1.5 text-sm'>
                      {Object.entries(rows).map(([label, value]) => (
                        <div
                          key={label}
                          className='flex justify-between gap-3 border-b border-ink-100 py-1.5'
                        >
                          <dt className='text-ink-600'>{label}</dt>
                          <dd className='text-right font-semibold text-ink-900'>
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {selected.url && (
          <a
            href={selected.url}
            target='_blank'
            rel='noopener noreferrer'
            className='mt-6 inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-ink-800'
          >
            Source : automobile.tn
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className='h-3 w-3'
            />
          </a>
        )}
      </div>
    </div>
  )
}
