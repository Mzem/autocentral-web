import type {
  OccasionLink,
  OccasionPage
} from '../../api/services/occasion.service'
import { dotNumber } from '../helpers'

export const occasionHref = (path: string): string =>
  path ? `/occasion/${path}` : '/occasion'

/** "à Tunis", "au Kef", or "en Tunisie" without a region. */
export function inRegion(region?: string): string {
  if (!region) return 'en Tunisie'
  return region.startsWith('Le ') ? `au ${region.slice(3)}` : `à ${region}`
}

/** "Renault Clio", or undefined for a page about every make. */
const carName = (make?: string, model?: string): string | undefined =>
  [make, model].filter(Boolean).join(' ') || undefined

/** "Renault Clio d'occasion à Tunis" */
export function occasionLabel(
  of: Pick<OccasionLink, 'make' | 'model' | 'region'>
): string {
  const cars = carName(of.make, of.model) ?? 'Voitures'
  return `${cars} d'occasion ${inRegion(of.region)}`
}

/** Rounded figure (only an indication) that a line break can't cut. */
const rounded = (value: number, step: number, unit: string): string =>
  `${dotNumber(Math.round(value / step) * step)} ${unit}`.replace(
    / /g,
    '\u00a0'
  )

export const price = (value: number): string => rounded(value, 100, 'DT')
export const mileage = (value: number): string => rounded(value, 1000, 'km')

export interface OccasionTexts {
  title: string
  h1: string
  /** Facts of the page in full sentences (also its meta description). */
  summary: string
}

export function occasionTexts(
  page: OccasionPage,
  pageNumber = 1
): OccasionTexts {
  const cars = carName(page.make?.name, page.model?.name)
  const where = inRegion(page.region?.name)
  const label = occasionLabel({
    make: page.make?.name,
    model: page.model?.name,
    region: page.region?.name
  })
  const h1 = page.path ? label : `${label}, par marque et par ville`
  const title = page.path
    ? `${cars ?? "Voiture d'"}${cars ? ' ' : ''}occasion ${
        page.region ? where : 'Tunisie'
      } : prix et annonces`
    : h1

  const ads = `${dotNumber(page.count)} annonce${page.count > 1 ? 's' : ''}`
  const sentences = [
    `${ads} de ${cars ?? 'voitures'} d'occasion ${where}, publiée${
      page.count > 1 ? 's' : ''
    } ces 4 derniers mois.`
  ]
  if (page.medianPrice && page.lowPrice && page.highPrice)
    sentences.push(
      `Prix médian : ${price(
        page.medianPrice
      )}, la moitié des annonces entre ${price(page.lowPrice)} et ${price(
        page.highPrice
      )}.`
    )
  if (page.medianKm)
    sentences.push(`Kilométrage médian : ${mileage(page.medianKm)}.`)

  const suffix = pageNumber > 1 ? ` - page ${pageNumber}` : ''
  return {
    title: `${title}${suffix} | Autocentral`,
    h1: `${h1}${suffix}`,
    summary: sentences.join(' ')
  }
}

/** From the widest page to this one. */
export function occasionBreadcrumb(
  page: Pick<OccasionPage, 'make' | 'model' | 'region' | 'path'>
): { name: string; path: string }[] {
  const { make, model, region } = page
  const steps = [{ name: 'Occasion', path: '' }]
  if (make) steps.push({ name: make.name, path: make.id })
  if (make && model)
    steps.push({ name: model.name, path: `${make.id}/${model.id}` })
  if (region) steps.push({ name: region.name, path: page.path })
  return steps
}
