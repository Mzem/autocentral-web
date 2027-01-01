import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpRightFromSquare,
  faCheck,
  faChevronDown
} from '@fortawesome/free-solid-svg-icons'
import type { ReactNode } from 'react'
import type {
  GuideCommonEngine,
  GuideModelDetail
} from '../../../api/services/car-guides.service'
import { engineFacts, engineTitle } from '../../_lib/guide'
import { dotNumber } from '../../helpers'
import Label from '../Label'
import VerdictBadge from './VerdictBadge'

type Sheet = GuideModelDetail['reliability'][number]

const CONSUMPTION_SOURCE =
  'https://www.data.gouv.fr/datasets/emissions-de-co2-et-de-polluants-des-vehicules-commercialises-en-france/'

/** A block that opens: what few people need stays out of the way. */
export function More({
  title,
  children,
  id,
  open
}: {
  title: string
  children: ReactNode
  id?: string
  open?: boolean
}) {
  return (
    <details
      id={id}
      open={open}
      className='group mt-4 scroll-mt-24 rounded-2xl ring-1 ring-ink-200 [&_summary::-webkit-details-marker]:hidden'
    >
      <summary className='flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm font-bold transition-colors hover:bg-ink-50 lg:text-base'>
        {title}
        <FontAwesomeIcon
          icon={faChevronDown}
          className='h-3.5 w-3.5 shrink-0 text-ink-500 transition-transform group-open:rotate-180'
        />
      </summary>
      <div className='px-4 pb-4'>{children}</div>
    </details>
  )
}

/** What is known of an engine; what to look at before buying opens below. */
function SheetCard({ sheet }: { sheet: Sheet }) {
  return (
    <details className='group/sheet rounded-xl bg-ink-50 [&_summary::-webkit-details-marker]:hidden'>
      <summary className='cursor-pointer list-none rounded-xl p-3.5 transition-colors hover:bg-ink-100'>
        <span className='flex flex-wrap items-center justify-between gap-2'>
          <b className='text-sm leading-snug lg:text-base'>{sheet.name}</b>
          <VerdictBadge verdict={sheet.verdict} />
        </span>
        <span className='mt-1.5 block text-sm leading-relaxed text-ink-700'>
          {sheet.summary}
        </span>
        <span className='mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand-500'>
          Quoi vérifier avant d&apos;acheter
          <FontAwesomeIcon
            icon={faChevronDown}
            className='h-3 w-3 transition-transform group-open/sheet:rotate-180'
          />
        </span>
      </summary>
      <div className='px-3.5 pb-3.5'>
        <ul className='flex flex-col gap-1.5'>
          {sheet.checks.map((check) => (
            <li key={check} className='flex gap-2 text-sm leading-snug'>
              <FontAwesomeIcon
                icon={faCheck}
                className='mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500'
              />
              {check}
            </li>
          ))}
        </ul>
        <p className='flex flex-wrap gap-x-3 pt-3 text-xs text-ink-500'>
          Source :
          {sheet.sources.map(({ label, url }) => (
            <a
              key={url}
              href={url}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-1 underline-offset-2 hover:underline'
            >
              {label}
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className='h-2.5 w-2.5'
              />
            </a>
          ))}
        </p>
      </div>
    </details>
  )
}

/** Power, road tax and fuel of an engine: what is not known is not shown. */
function Facts({ engine }: { engine: GuideCommonEngine }) {
  const facts = engineFacts(engine)
  if (facts.length === 0) return null
  return (
    <dl className='mt-2.5 flex gap-1.5 text-center'>
      {facts.map(({ label, value, note }) => (
        <div
          key={label}
          className='flex grow flex-col rounded-xl px-2 py-2 ring-1 ring-inset ring-ink-200'
        >
          <dt className='text-xs text-ink-500'>
            <Label>{label}</Label>
          </dt>
          <dd className='whitespace-nowrap text-sm font-extrabold lg:text-base'>
            {value}
          </dd>
          <dd className='text-xs text-ink-500'>{note}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Engines of the cars for sale, as the sellers write them ("Essence 1.2"), with
 * what is known of each; then those hardly seen in Tunisia.
 */
export default function Engines({ guide }: { guide: GuideModelDetail }) {
  const sheets = new Map(guide.reliability.map((sheet) => [sheet.id, sheet]))
  const common = new Set(guide.commonEngines.flatMap((e) => e.sheetIds))
  const rest = guide.reliability.filter((sheet) => !common.has(sheet.id))
  return (
    <>
      <ul className='mt-4 grid items-start gap-3 md:grid-cols-2 lg:gap-4'>
        {guide.commonEngines.map((engine) => {
          const known = engine.sheetIds.flatMap((id) => sheets.get(id) ?? [])
          return (
            <li
              key={engineTitle(engine)}
              className='rounded-2xl p-3.5 ring-1 ring-ink-200 lg:p-4'
            >
              <h3 className='flex items-baseline justify-between gap-3'>
                <span className='text-lg font-extrabold leading-tight'>
                  {engineTitle(engine)}
                </span>
                <span className='text-xs font-medium text-ink-500'>
                  {dotNumber(engine.nbPosts)} annonces
                </span>
              </h3>
              <Facts engine={engine} />
              {known.length > 1 && (
                <p className='mt-2.5 text-xs text-ink-600'>
                  {known.length} moteurs différents. Demandez lequel au vendeur.
                </p>
              )}
              <div className='mt-2.5 flex flex-col gap-2'>
                {known.map((sheet) => (
                  <SheetCard key={sheet.id} sheet={sheet} />
                ))}
              </div>
              {known.length === 0 ? (
                <p className='text-sm text-ink-500'>
                  Pas encore d&apos;avis sûr sur ce moteur.
                </p>
              ) : (
                known.length === 1 &&
                !engine.verdict && (
                  <p className='mt-2 text-xs text-ink-600'>
                    Autres moteurs {engineTitle(engine).toLowerCase()} : pas
                    encore d&apos;avis.
                  </p>
                )
              )}
            </li>
          )
        })}
      </ul>
      {guide.commonEngines.some((engine) => engine.liters) && (
        <p className='mt-3 text-xs text-ink-500'>
          Litres annoncés par le constructeur. En vrai, comptez un peu plus.{' '}
          <a
            href={CONSUMPTION_SOURCE}
            target='_blank'
            rel='noopener noreferrer'
            className='underline-offset-2 hover:underline'
          >
            Sources : ADEME
          </a>{' '}
          et catalogue du neuf.
        </p>
      )}
      {rest.length > 0 && (
        <More title={`Moteurs plus rares (${rest.length})`}>
          <div className='grid items-start gap-3 md:grid-cols-2'>
            {rest.map((sheet) => (
              <SheetCard key={sheet.id} sheet={sheet} />
            ))}
          </div>
        </More>
      )}
    </>
  )
}
