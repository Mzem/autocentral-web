import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { faCarSide, faTags } from '@fortawesome/free-solid-svg-icons'
import { getGuideMake as fetchGuideMake } from '../../../../api/services/car-guides.service'
import { makeLogo } from '../../../../api/services/new-cars.service'
import GuideModelCard from '../../../_components/guides/GuideModelCard'
import GuideShell from '../../../_components/guides/GuideShell'
import LinkCard from '../../../_components/guides/LinkCard'
import { LogoBox } from '../../../_components/guides/MakeTile'
import { localCarMakeLogoIds } from '../../../_lib/carMakeLogos'
import { guideHref } from '../../../_lib/guide'
import { occasionHref, price } from '../../../_lib/occasion'
import { acPageMetadata } from '../../../_lib/site-metadata'
import { dotNumber } from '../../../helpers'

export const dynamic = 'force-dynamic'

// One call per request, shared by generateMetadata and the page.
const getGuideMake = cache(fetchGuideMake)

type Props = { params: { makeId: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await getGuideMake(params.makeId).catch(() => undefined)
  if (!guide) return {}
  const { name, id } = guide.make
  const models = guide.models.slice(0, 5).map((model) => model.name)
  return acPageMetadata({
    title: `${name} : quel modèle acheter en Tunisie ? | Autocentral`,
    description: `Guide d'achat ${name} en Tunisie (${models.join(
      ', '
    )}…) : moteurs, points à vérifier, prix d'occasion et prix neuf.`,
    path: guideHref(id)
  })
}

export default async function AcGuideMake({ params }: Props) {
  const guide = await getGuideMake(params.makeId)
  if (!guide) notFound()
  const { make, models, used, newMakeId } = guide
  // What can be bought today, then the rest as a plain list of links.
  const current = models.filter((model) => model.nbPosts > 0 || model.isOnSale)
  const shown = current.length > 0 ? current : models
  const rare =
    current.length > 0 ? models.filter((m) => !shown.includes(m)) : []

  return (
    <GuideShell steps={[{ name: make.name, path: make.id }]}>
      <div className='mt-4 flex items-center gap-4'>
        <LogoBox
          logo={makeLogo(
            { carMakeId: make.id, logo: make.logo },
            localCarMakeLogoIds()
          )}
          name={make.name}
          className='h-14 w-14 shrink-0 lg:h-20 lg:w-20'
        />
        <div>
          <h1 className='text-2xl font-extrabold leading-tight tracking-tight lg:text-4xl'>
            {make.name}
          </h1>
          <p className='text-sm text-ink-700 lg:text-base'>
            Choisissez le modèle
          </p>
        </div>
      </div>

      {(used || newMakeId) && (
        <div className='mt-5 grid gap-3 md:grid-cols-2'>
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
          {newMakeId && (
            <LinkCard
              href={`/neuf/${newMakeId}`}
              icon={faCarSide}
              title={`${make.name} neuve`}
            >
              Prix de chaque version en Tunisie
            </LinkCard>
          )}
        </div>
      )}

      <ul className='mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4'>
        {shown.map((model) => (
          <li key={model.slug}>
            <GuideModelCard makeId={make.id} model={model} />
          </li>
        ))}
      </ul>

      {rare.length > 0 && (
        <section className='mt-10'>
          <h2 className='text-lg font-extrabold tracking-tight lg:text-xl'>
            Autres modèles {make.name}
          </h2>
          <ul className='mt-4 flex flex-wrap gap-2'>
            {rare.map((model) => (
              <li key={model.slug}>
                <Link
                  href={guideHref(`${make.id}/${model.slug}`)}
                  prefetch={false}
                  className='inline-flex rounded-full bg-ink-100 px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-ink-200'
                >
                  {model.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </GuideShell>
  )
}
