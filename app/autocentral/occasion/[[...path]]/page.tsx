import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import {
  getOccasionPage as fetchOccasionPage,
  type OccasionPage
} from '../../../../api/services/occasion.service'
import { occasionHref, occasionTexts } from '../../../_lib/occasion'
import { acPageMetadata } from '../../../_lib/site-metadata'
import Occasion from '../../../_views/Occasion'

// One call per request, shared by generateMetadata and the page.
const getOccasionPage = cache(fetchOccasionPage)

type Props = {
  params: { path?: string[] }
  searchParams: Record<string, string | string[] | undefined>
}

/** Page number of the URL, or undefined when it makes no sense. */
function toPageNumber(
  value: string | string[] | undefined
): number | undefined {
  if (value === undefined) return 1
  return typeof value === 'string' && /^[1-9]\d{0,3}$/.test(value)
    ? Number(value)
    : undefined
}

// Junk URLs (bots) stop here, before the API call.
const isPath = (path: string[]): boolean =>
  path.length <= 3 && path.every((segment) => /^[a-z0-9-]{1,60}$/.test(segment))

async function load({
  params,
  searchParams
}: Props): Promise<{ page?: OccasionPage; pageNumber: number }> {
  const path = params.path ?? []
  const pageNumber = toPageNumber(searchParams.page)
  if (!pageNumber || !isPath(path)) return { pageNumber: 1 }
  return { page: await getOccasionPage(path.join('/'), pageNumber), pageNumber }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, pageNumber } = await load(props).catch(() => ({
    // API down: the page itself shows the error.
    page: undefined,
    pageNumber: 1
  }))
  if (!page) return {}
  const { title, summary } = occasionTexts(page, pageNumber)
  return {
    ...acPageMetadata({
      title,
      description: summary,
      path:
        occasionHref(page.path) + (pageNumber > 1 ? `?page=${pageNumber}` : '')
    }),
    ...(page.isIndexable ? {} : { robots: 'noindex, follow' })
  }
}

/** Used cars by make, model and region, e.g. /occasion/renault/clio/tunis. */
export default async function OccasionRoute(props: Props) {
  const { page, pageNumber } = await load(props)
  if (!page) notFound()
  return <Occasion page={page} pageNumber={pageNumber} />
}
