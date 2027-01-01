import type {
  GuideCommonEngine,
  GuideGeneration,
  GuideModelDetail,
  ReliabilityVerdict
} from '../../api/services/car-guides.service'
import { dotNumber } from '../helpers'
import { fuelLabel } from '../types'
import { price } from './occasion'

/** "renault/clio" → its buying guide; '' for the list of the makes. */
export const guideHref = (path: string): string =>
  path ? `/fiche-technique/${path}` : '/fiche-technique'

/** Short words that everybody knows. */
export const VERDICT_LABELS: Record<ReliabilityVerdict, string> = {
  fiable: 'Fiable',
  correct: 'Correct',
  surveiller: 'Attention',
  eviter: 'À éviter'
}

/** "Essence 1.2", "Électrique" */
export const engineTitle = ({
  fuel,
  cylinder
}: Pick<GuideCommonEngine, 'fuel' | 'cylinder'>): string =>
  [fuelLabel(fuel), cylinder].filter(Boolean).join(' ')

/** "depuis 2023", "2019 à 2023" */
export function generationYears({
  fromYear,
  toYear
}: Pick<GuideGeneration, 'fromYear' | 'toYear'>): string {
  if (!fromYear) return 'Autres années'
  return toYear ? `${fromYear} à ${toYear}` : `Depuis ${fromYear}`
}

/** "130 DT", or "65 à 130 DT" over several values. */
export function priceRange(values: number[]): string | undefined {
  if (values.length === 0) return undefined
  const text = (value: number) =>
    Number.isInteger(value)
      ? dotNumber(value) ?? ''
      : String(value).replace('.', ',')
  const min = Math.min(...values)
  const max = Math.max(...values)
  return `${min === max ? text(min) : `${text(min)} à ${text(max)}`}\u00a0DT`
}

const carName = (guide: GuideModelDetail): string =>
  `${guide.make.name} ${guide.name}`

/** Cheapest model sold new today. */
export const newModelOf = (guide: GuideModelDetail) =>
  guide.newModels.find((model) => model.isAvailable)

const RECENT_YEARS = 4

/** First sold so lately that nobody knows how its engines last. */
export function isRecentModel(guide: GuideModelDetail): boolean {
  const years = guide.generations.map(({ fromYear }) => fromYear ?? 0)
  return (
    !!newModelOf(guide) &&
    years.length > 0 &&
    Math.min(...years) >= new Date().getFullYear() - RECENT_YEARS
  )
}

/** Engines to look for, and to leave, among those really for sale. */
export function guideAdvice(guide: GuideModelDetail): {
  good: string[]
  bad: string[]
} {
  const common = new Set(guide.commonEngines.flatMap((e) => e.sheetIds))
  const names = (verdict: ReliabilityVerdict) =>
    guide.reliability
      .filter((sheet) => common.has(sheet.id) && sheet.verdict === verdict)
      .map((sheet) => sheet.name)
  const reliable = names('fiable')
  return {
    good: reliable.length > 0 ? reliable : names('correct').slice(0, 2),
    bad: names('eviter')
  }
}

export function guideTexts(guide: GuideModelDetail): {
  title: string
  description: string
} {
  const name = carName(guide)
  const newPrice = newModelOf(guide)?.minPrice
  const facts = [
    guide.reliability.length > 0 && 'quel moteur choisir, points à vérifier',
    guide.used?.medianPrice &&
      `prix d'occasion autour de ${price(guide.used.medianPrice)}`,
    newPrice && `prix neuf dès ${dotNumber(newPrice)} DT`,
    guide.taxes.length > 0 && 'vignette',
    guide.consumptions.length > 0 && 'consommation'
  ].filter(Boolean)
  return {
    title: `${name} : ${
      guide.reliability.length > 0 ? 'fiabilité, ' : ''
    }prix et vignette en Tunisie | Autocentral`,
    description: `${name} en Tunisie${
      facts.length ? ` : ${facts.join(', ')}` : ''
    }.`
  }
}

const liters = (value: number): string => `${String(value).replace('.', ',')} L`

/** Figures shown on the card of an engine. */
export function engineFacts(
  engine: GuideCommonEngine
): { label: string; value: string; note: string }[] {
  const { cv, tax, liters: per100, cost } = engine
  return [
    ...(cv ? [{ label: 'Puissance', value: `${cv} CV`, note: 'fiscaux' }] : []),
    ...(tax
      ? [{ label: 'Vignette', value: priceRange([tax])!, note: 'par an' }]
      : []),
    ...(per100
      ? [
          {
            label: 'Carburant',
            value: [liters(per100), cost && `${cost} DT`]
              .filter(Boolean)
              .join(' = '),
            note: 'pour 100 km, environ'
          }
        ]
      : [])
  ]
}

/** Dinars for 100 km: what is sold new, or the engines of the ads. */
export function cheapestFuel(guide: GuideModelDetail): number | undefined {
  const costs = (
    guide.consumptions.length > 0 ? guide.consumptions : guide.commonEngines
  ).flatMap(({ cost }) => cost ?? [])
  return costs.length > 0 ? Math.min(...costs) : undefined
}
