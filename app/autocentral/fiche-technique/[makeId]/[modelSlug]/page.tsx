import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { getGuideModel as fetchGuideModel } from '../../../../../api/services/car-guides.service'
import { guideHref, guideTexts } from '../../../../_lib/guide'
import { sharpImage } from '../../../../../api/services/new-cars.service'
import { acPageMetadata } from '../../../../_lib/site-metadata'
import GuideModel from '../../../../_views/GuideModel'

export const dynamic = 'force-dynamic'

// One call per request, shared by generateMetadata and the page.
const getGuideModel = cache(fetchGuideModel)

type Props = { params: { makeId: string; modelSlug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await getGuideModel(params.makeId, params.modelSlug).catch(
    () => undefined
  )
  if (!guide) return {}
  return {
    ...acPageMetadata({
      ...guideTexts(guide),
      path: guideHref(`${guide.make.id}/${guide.slug}`),
      image: sharpImage(guide.image)
    }),
    ...(guide.isIndexable ? {} : { robots: 'noindex, follow' })
  }
}

/** Buying guide of a model, e.g. /fiche-technique/renault/clio. */
export default async function AcGuideModel({ params }: Props) {
  const guide = await getGuideModel(params.makeId, params.modelSlug)
  if (!guide) notFound()
  return <GuideModel guide={guide} />
}
