import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBookOpen,
  faTags
} from '@fortawesome/free-solid-svg-icons'
import {
  getNewCarMake,
  makeLogo,
  MERGED_NEW_MAKES,
  NewCarModel,
  sharpImage
} from '../../../../api/services/new-cars.service'
import { localCarMakeLogoIds } from '../../../_lib/carMakeLogos'
import { DiscontinuedBadge } from '../../../_components/new-cars/NewCarBadges'
import LinkCard from '../../../_components/guides/LinkCard'
import { LogoBox } from '../../../_components/guides/MakeTile'
import { guideHref } from '../../../_lib/guide'
import { occasionHref, price } from '../../../_lib/occasion'
import { acPageMetadata } from '../../../_lib/site-metadata'
import { dotNumber } from '../../../helpers'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params
}: {
  params: { makeId: string }
}): Promise<Metadata> {
  const detail = await getNewCarMake(params.makeId).catch(() => undefined)
  const name = detail?.make.name ?? params.makeId
  return acPageMetadata({
    title: `${name} neuve en Tunisie : prix et fiches techniques | Autocentral`,
    description: `Tous les modèles ${name} neufs en Tunisie : prix de chaque version, fiche technique et historique des prix.`,
    path: `/neuf/${params.makeId}`
  })
}

function ModelCard({ model, makeId }: { model: NewCarModel; makeId: string }) {
  // The older versions are on the page of the model, after the current ones.
  const nbVersions = model.isAvailable
    ? model.nbVersions - model.nbDiscontinuedVersions
    : model.nbVersions
  return (
    <Link
      href={`/neuf/${makeId}/${model.slug}`}
      className='group flex h-full flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-white/10 transition-all hover:-translate-y-0.5 hover:ring-brand-500/50'
    >
      <span className='flex aspect-[16/10] items-center justify-center bg-gradient-to-b from-white/10 to-white/0 p-3'>
        {model.image ? (
          <img
            src={sharpImage(model.image)}
            alt=''
            loading='lazy'
            className='max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105'
          />
        ) : (
          <span className='text-sm text-white/40'>Photo indisponible</span>
        )}
      </span>
      <span className='flex flex-1 flex-col gap-1 p-3'>
        <span className='font-bold leading-tight'>{model.name}</span>
        {!model.isAvailable && (
          <span>
            <DiscontinuedBadge />
          </span>
        )}
        <span className='text-xs text-white/60'>
          {model.isAvailable
            ? model.minPrice
              ? `À partir de ${dotNumber(model.minPrice)} DT`
              : 'Prix sur demande'
            : model.firstYear && model.lastYear
            ? `Vendue ${
                model.firstYear === model.lastYear
                  ? `en ${model.firstYear}`
                  : `de ${model.firstYear} à ${model.lastYear}`
              }`
            : 'Plus commercialisée'}
        </span>
        {nbVersions > 0 && (
          <span className='mt-auto text-[0.7rem] text-white/45'>
            {nbVersions} version{nbVersions > 1 ? 's' : ''}
          </span>
        )}
      </span>
    </Link>
  )
}

export default async function NewCarsMakePage({
  params
}: {
  params: { makeId: string }
}) {
  const merged = MERGED_NEW_MAKES[params.makeId]
  if (merged) permanentRedirect(`/neuf/${merged}`)
  const detail = await getNewCarMake(params.makeId)
  if (!detail) notFound()
  const { make, models, used, guidePath } = detail
  const logo = makeLogo(make, localCarMakeLogoIds())
  const onSale = models.filter((m) => m.isAvailable)
  const past = models.filter((m) => !m.isAvailable)

  return (
    <div className='min-h-screen w-full bg-black pb-16 pt-14 text-white lg:pt-16'>
      <div className='mx-auto mt-6 w-[92%] xl:max-w-6xl lg:mt-12'>
        <Link
          href='/neuf'
          className='inline-flex items-center gap-2 text-sm text-white/60 hover:text-white'
        >
          <FontAwesomeIcon icon={faArrowLeft} className='h-3.5 w-3.5' />
          Toutes les marques
        </Link>
        <div className='mt-4 flex items-center gap-4'>
          {logo && (
            <span className='flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-2 lg:h-16 lg:w-16'>
              <LogoBox logo={logo} name={make.name} className='h-full w-full' />
            </span>
          )}
          <div>
            <h1 className='text-2xl font-extrabold tracking-tight lg:text-4xl'>
              {make.name} neuve
            </h1>
            {make.isAvailable ? (
              <p className='text-sm text-white/60'>
                {onSale.length} modèle{onSale.length > 1 ? 's' : ''} en vente
                {make.minPrice ? ` · dès ${dotNumber(make.minPrice)} DT` : ''}
              </p>
            ) : (
              <p className='mt-1 flex items-center gap-2 text-sm text-white/60'>
                <DiscontinuedBadge label='Marque arrêtée' />
                Plus vendue neuve en Tunisie
              </p>
            )}
          </div>
        </div>

        <ul className='mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4'>
          {onSale.map((model) => (
            <li key={model.id}>
              <ModelCard model={model} makeId={make.id} />
            </li>
          ))}
        </ul>

        {(used || guidePath) && (
          <div className='mt-8 grid gap-3 md:grid-cols-2'>
            {used && (
              <LinkCard
                href={occasionHref(used.path)}
                icon={faTags}
                title={`${make.name} d'occasion`}
              >
                {dotNumber(used.count)} annonce{used.count > 1 ? 's' : ''}
                {used.medianPrice && ` · autour de ${price(used.medianPrice)}`}
              </LinkCard>
            )}
            {guidePath && (
              <LinkCard
                href={guideHref(guidePath)}
                icon={faBookOpen}
                title={`Guide d'achat ${make.name}`}
              >
                Quel moteur choisir, quoi vérifier, la vignette
              </LinkCard>
            )}
          </div>
        )}

        {past.length > 0 && (
          <>
            <h2 className='mt-12 flex items-center gap-2 text-lg font-bold lg:text-xl'>
              Anciens modèles
              <DiscontinuedBadge />
            </h2>
            <p className='mt-1 text-sm text-white/55'>
              Plus vendus neufs, avec leurs derniers prix connus.
            </p>
            <ul className='mt-4 grid grid-cols-2 gap-3 opacity-90 md:grid-cols-3 lg:grid-cols-4 lg:gap-4'>
              {past.map((model) => (
                <li key={model.id}>
                  <ModelCard model={model} makeId={make.id} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
