import type { Metadata } from 'next'
import {
  getGuideMakes,
  type GuideMakeItem
} from '../../../api/services/car-guides.service'
import { makeLogo } from '../../../api/services/new-cars.service'
import GuideShell from '../../_components/guides/GuideShell'
import MakeTile from '../../_components/guides/MakeTile'
import { localCarMakeLogoIds } from '../../_lib/carMakeLogos'
import { guideHref } from '../../_lib/guide'
import { acPageMetadata } from '../../_lib/site-metadata'

// Its old address is kept: it is known from Google and from tunisiancars.com.tn
// (redirected here).
export const metadata: Metadata = acPageMetadata({
  title:
    "Guide d'achat auto en Tunisie : fiabilité, prix, vignette | Autocentral",
  description:
    "Avant d'acheter une voiture en Tunisie : quel moteur choisir, quoi vérifier, combien elle coûte en occasion et en neuf, sa vignette et sa consommation.",
  path: '/fiche-technique'
})

// Rendered per request, like /neuf: never baked at build without the API.
export const dynamic = 'force-dynamic'

const NB_POPULAR = 12

function MakeGrid({ title, makes }: { title: string; makes: GuideMakeItem[] }) {
  const localLogos = localCarMakeLogoIds()
  if (makes.length === 0) return null
  return (
    <section className='mt-10'>
      <h2 className='text-lg font-extrabold tracking-tight lg:text-xl'>
        {title}
      </h2>
      <ul className='mt-4 grid grid-cols-3 gap-2.5 md:grid-cols-6 lg:gap-3'>
        {makes.map((make) => (
          <li key={make.id}>
            <MakeTile
              href={guideHref(make.id)}
              name={make.name}
              logo={makeLogo(
                { carMakeId: make.id, logo: make.logo },
                localLogos
              )}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function AcGuideMakes() {
  const makes = await getGuideMakes()
  const popular = [...makes]
    .sort((a, b) => b.nbPosts - a.nbPosts)
    .slice(0, NB_POPULAR)
  const others = makes.filter((make) => !popular.includes(make))

  return (
    <GuideShell>
      <h1 className='mt-6 text-2xl font-extrabold leading-tight tracking-tight lg:mt-10 lg:text-4xl'>
        Quelle voiture acheter ?
      </h1>
      <p className='mt-2 max-w-2xl text-sm leading-relaxed text-ink-700 lg:text-base'>
        Choisissez la marque, puis le modèle : quel moteur prendre, quoi
        vérifier, et combien ça coûte en Tunisie.
      </p>
      <MakeGrid title='Les plus courantes' makes={popular} />
      <MakeGrid
        title='Marques chinoises'
        makes={others.filter((make) => make.isChinese)}
      />
      <MakeGrid
        title='Autres marques'
        makes={others.filter((make) => !make.isChinese)}
      />
    </GuideShell>
  )
}
