import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBookOpen,
  faMagnifyingGlass,
  faTags
} from '@fortawesome/free-solid-svg-icons'
import {
  getNewCarModel,
  MERGED_NEW_MAKES,
  sharpImage
} from '../../../../../api/services/new-cars.service'
import CarPostCard from '../../../../_components/car-posts/CarPostCard'
import { More } from '../../../../_components/guides/Engines'
import LinkCard from '../../../../_components/guides/LinkCard'
import NewCarVersions from '../../../../_components/new-cars/NewCarVersions'
import PriceHistoryChart from '../../../../_components/new-cars/PriceHistoryChart'
import { DiscontinuedBadge } from '../../../../_components/new-cars/NewCarBadges'
import { guideHref } from '../../../../_lib/guide'
import { occasionHref, price } from '../../../../_lib/occasion'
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
  const merged = MERGED_NEW_MAKES[params.makeId]
  if (merged) permanentRedirect(`/neuf/${merged}`)
  const detail = await getNewCarModel(params.makeId, params.modelSlug)
  if (!detail) notFound()
  const { make, model, versions, used, guidePath } = detail
  const usedPosts = detail.usedPosts ?? []
  const onSale = versions.filter((version) => version.isAvailable)
  // A model no longer sold has nothing but older versions.
  const main = onSale.length > 0 ? onSale : versions
  const older = versions.filter((version) => !main.includes(version))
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
              {!model.isAvailable && (
                <p className='mt-2'>
                  <DiscontinuedBadge />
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
                {main.length} version{main.length > 1 ? 's' : ''}
                {model.isAvailable ? ' en vente' : ''}
              </p>
              {used && (
                <Link
                  href={occasionHref(used.path)}
                  className='mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white/85'
                >
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    className='h-3.5 w-3.5'
                  />
                  {used.count > 1
                    ? `${dotNumber(used.count)} ${used.name} d'occasion`
                    : `${used.name} d'occasion`}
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
          {/* What is sold today comes first and alone. */}
          <NewCarVersions
            title={model.isAvailable ? 'Versions en vente' : 'Versions'}
            versions={main}
            initialVersionId={searchParams.v}
          />

          {(used || guidePath) && (
            <section className='mt-12'>
              <h2 className='text-lg font-extrabold tracking-tight lg:text-xl'>
                {used ? `${used.name} d'occasion` : "Avant d'acheter"}
              </h2>
              <div className='mt-4 grid gap-3 md:grid-cols-2'>
                {used && (
                  <LinkCard
                    href={occasionHref(used.path)}
                    icon={faTags}
                    title={
                      used.count > 1
                        ? `Voir les ${dotNumber(used.count)} annonces`
                        : "Voir l'annonce"
                    }
                  >
                    {used.medianPrice
                      ? `Autour de ${price(used.medianPrice)}`
                      : 'Toutes les annonces en Tunisie'}
                  </LinkCard>
                )}
                {guidePath && (
                  <LinkCard
                    href={guideHref(guidePath)}
                    icon={faBookOpen}
                    title={`${fullName} : lisez avant d'acheter`}
                  >
                    Quel moteur choisir, quoi vérifier, la vignette
                  </LinkCard>
                )}
              </div>
              {usedPosts.length > 0 && (
                <ul className='mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
                  {usedPosts.map((post) => (
                    <CarPostCard key={post.id} post={post} />
                  ))}
                </ul>
              )}
            </section>
          )}

          {(older.length > 0 || priceHistory.length > 1) && (
            <section className='mt-12'>
              <h2 className='text-lg font-extrabold tracking-tight lg:text-xl'>
                Les années d&apos;avant
              </h2>
              {/* The model's "à partir de" price over the years, all sources
                  merged into this one sheet. */}
              {priceHistory.length > 1 && (
                <More title='Évolution du prix neuf'>
                  <p className='text-xs text-ink-500'>
                    Prix « à partir de » de la {fullName} neuve
                    {priceSources.length > 0
                      ? ` · sources : ${priceSources.join(', ')}`
                      : ''}
                  </p>
                  <div className='mt-3 max-w-3xl'>
                    <PriceHistoryChart
                      points={priceHistory}
                      ongoing={model.isAvailable}
                    />
                  </div>
                </More>
              )}
              {older.length > 0 && (
                <More
                  title={`Anciennes versions (${older.length})`}
                  // Coming from the ad of a car of that time.
                  open={older.some((version) => version.id === searchParams.v)}
                >
                  <NewCarVersions
                    title='Plus vendues neuves'
                    versions={older}
                    initialVersionId={searchParams.v}
                  />
                </More>
              )}
            </section>
          )}
        </div>
      </section>
    </div>
  )
}
