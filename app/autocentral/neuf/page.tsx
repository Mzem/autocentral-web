import type { Metadata } from 'next'
import {
  getNewCarMakes,
  makeLogo
} from '../../../api/services/new-cars.service'
import { localCarMakeLogoIds } from '../../_lib/carMakeLogos'
import { DiscontinuedBadge } from '../../_components/new-cars/NewCarBadges'
import MakeTile from '../../_components/guides/MakeTile'
import { acPageMetadata } from '../../_lib/site-metadata'
import { dotNumber } from '../../helpers'

export const metadata: Metadata = acPageMetadata({
  title: 'Prix des voitures neuves en Tunisie | Autocentral',
  description:
    'Toutes les voitures neuves vendues en Tunisie par marque : prix de chaque version, fiche technique et historique des prix.',
  path: '/neuf'
})

// Rendered per request (never baked at build, when the API may be away); the
// API calls themselves are cached an hour (catalogue refreshed nightly).
export const dynamic = 'force-dynamic'

export default async function NewCarsBrandsPage() {
  const makes = await getNewCarMakes()
  const localLogos = localCarMakeLogoIds()

  return (
    <div className='min-h-screen w-full bg-black pb-16 pt-14 text-white lg:pt-16'>
      <div className='mx-auto mt-6 w-[92%] xl:max-w-6xl lg:mt-12'>
        <h1 className='text-2xl font-extrabold tracking-tight lg:text-4xl'>
          Véhicules neufs
        </h1>
        <p className='mt-2 max-w-2xl text-sm text-white/65 lg:text-base'>
          Choisissez une marque : prix de chaque version, fiche technique et
          évolution des prix du neuf en Tunisie.
        </p>

        {makes.length === 0 ? (
          <p className='mt-10 rounded-2xl bg-white/5 p-6 text-sm text-white/70 ring-1 ring-white/10'>
            Le catalogue des véhicules neufs est en cours de chargement. Revenez
            dans quelques instants.
          </p>
        ) : (
          <ul className='mt-8 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:mt-10 lg:grid-cols-8 lg:gap-4'>
            {makes.map((make) => {
              const logo = makeLogo(make, localLogos)
              return (
                <li key={make.id}>
                  <MakeTile
                    href={`/neuf/${make.id}`}
                    name={make.name}
                    logo={logo}
                  >
                    {make.isAvailable ? (
                      <span className='text-[0.7rem] leading-tight text-ink-500'>
                        {make.nbModels} modèle{make.nbModels > 1 ? 's' : ''}
                        {make.minPrice && (
                          <span className='block'>
                            dès {dotNumber(make.minPrice)} DT
                          </span>
                        )}
                      </span>
                    ) : (
                      <DiscontinuedBadge tone='light' />
                    )}
                  </MakeTile>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
