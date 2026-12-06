import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faMagnifyingGlass
} from '@fortawesome/free-solid-svg-icons'
import {
  getNewCarModel,
  sharpImage
} from '../../../../../api/services/new-cars.service'
import NewCarVersions from '../../../../_components/new-cars/NewCarVersions'
import PriceHistoryChart from '../../../../_components/new-cars/PriceHistoryChart'
import {
  DiscontinuedBadge,
  HistoryBadge
} from '../../../../_components/new-cars/NewCarBadges'
import { acPageMetadata } from '../../../../_lib/site-metadata'
import { dotNumber } from '../../../../helpers'

export const dynamic = 'force-dynamic'

type Params = { makeId: string; modelSlug: string }

export async function generateMetadata({
  params
}: {
  params: Params
}): Promise<Metadata> {
  const detail = await getNewCarModel(params.makeId, params.modelSlug).catch(
    () => undefined
  )
  const name = detail
    ? `${detail.make.name} ${detail.model.name}`
    : `${params.makeId} ${params.modelSlug}`
  return acPageMetadata({
    title: `${name} neuve : prix en Tunisie et fiche technique | Autocentral`,
    description: `Prix neuf de chaque version de la ${name} en Tunisie, fiche technique et évolution du prix.`,
    path: `/neuf/${params.makeId}/${params.modelSlug}`,
    image: detail?.model.image
  })
}

export default async function NewCarModelPage({
  params,
  searchParams
}: {
  params: Params
  searchParams: { v?: string }
}) {
  const detail = await getNewCarModel(params.makeId, params.modelSlug)
  if (!detail) notFound()
  const { make, model, versions, nbUsedPosts } = detail
  const priceHistory = detail.priceHistory ?? []
  const priceSources = detail.priceSources ?? []
  const fullName = `${make.name} ${model.name}`

  return (
    <div className='min-h-screen w-full pt-14 lg:pt-16'>
      <section className='bg-black text-white'>
        <div className='mx-auto w-[92%] py-5 xl:max-w-6xl lg:py-7'>
          <Link
            href={`/neuf/${make.id}`}
            className='inline-flex items-center gap-2 text-sm text-white/60 hover:text-white'
          >
            <FontAwesomeIcon icon={faArrowLeft} className='h-3.5 w-3.5' />
            {make.name} neuve
          </Link>
          <div className='mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6'>
            <div className='flex-1'>
              <h1 className='text-2xl font-extrabold tracking-tight lg:text-4xl'>
                {fullName}
              </h1>
              {(!model.isAvailable || model.hasHistory) && (
                <p className='mt-2 flex flex-wrap gap-2'>
                  {!model.isAvailable && <DiscontinuedBadge />}
                  {model.hasHistory && <HistoryBadge />}
                </p>
              )}
              <p className='mt-2 text-base text-white/75 lg:text-lg'>
                {model.isAvailable
                  ? model.minPrice
                    ? `À partir de ${dotNumber(model.minPrice)} DT`
                    : 'Prix sur demande'
                  : model.firstYear && model.lastYear
                  ? `Vendue neuve ${
                      model.firstYear === model.lastYear
                        ? `en ${model.firstYear}`
                        : `de ${model.firstYear} à ${model.lastYear}`
                    }`
                  : 'Plus vendue neuve'}
              </p>
              <p className='text-sm text-white/50'>
                {versions.length} version{versions.length > 1 ? 's' : ''}
                {model.isAvailable && model.nbDiscontinuedVersions > 0
                  ? ` dont ${model.nbDiscontinuedVersions} ancienne${
                      model.nbDiscontinuedVersions > 1 ? 's' : ''
                    } (plus vendue${
                      model.nbDiscontinuedVersions > 1 ? 's' : ''
                    })`
                  : ''}
              </p>
              {nbUsedPosts > 0 && (
                <Link
                  href={`/annonces?q=${encodeURIComponent(fullName)}`}
                  className='mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white/85'
                >
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    className='h-3.5 w-3.5'
                  />
                  Voir les {fullName} d&apos;occasion
                </Link>
              )}
            </div>
            {/* The catalogue's largest picture is 800 px wide: shown at
                ≤ 320 css px it stays sharp on retina screens. */}
            {model.image && (
              <img
                src={sharpImage(model.image)}
                alt={fullName}
                className='w-full max-w-[240px] shrink-0 self-center object-contain sm:max-w-[320px]'
              />
            )}
          </div>
        </div>
      </section>

      <section className='bg-white text-ink-950'>
        <div className='mx-auto w-[92%] py-8 xl:max-w-6xl lg:py-12'>
          {/* The model's "à partir de" price over the years, all sources
              merged into this one sheet. */}
          {priceHistory.length > 1 && (
            <div className='mb-10 max-w-3xl'>
              <h2 className='text-lg font-extrabold tracking-tight'>
                Évolution du prix d&apos;appel
              </h2>
              <p className='mt-1 text-xs text-ink-500'>
                Prix « à partir de » de la {fullName} neuve
                {priceSources.length > 0
                  ? ` · sources : ${priceSources.join(', ')}`
                  : ''}
              </p>
              <div className='mt-3'>
                <PriceHistoryChart
                  points={priceHistory}
                  ongoing={model.isAvailable}
                />
              </div>
            </div>
          )}
          <NewCarVersions
            versions={versions}
            initialVersionId={searchParams.v}
          />
        </div>
      </section>
    </div>
  )
}
