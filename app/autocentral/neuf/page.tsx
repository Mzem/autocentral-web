import type { Metadata } from 'next'
import Link from 'next/link'
import {
  getNewCarMakes,
  makeLogo
} from '../../../api/services/new-cars.service'
import { localCarMakeLogoIds } from '../../_lib/carMakeLogos'
import { DiscontinuedBadge } from '../../_components/new-cars/NewCarBadges'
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
                  <Link
                    href={`/neuf/${make.id}`}
                    className='group flex h-full flex-col items-center gap-2 rounded-2xl bg-white p-3 text-center text-ink-950 ring-1 ring-white/10 transition-all hover:-translate-y-0.5 hover:ring-2 hover:ring-brand-500'
                  >
                    <span className='flex h-12 w-full items-center justify-center lg:h-14'>
                      {logo ? (
                        <img
                          src={logo}
                          alt=''
                          loading='lazy'
                          className='max-h-full max-w-[80%] object-contain'
                        />
                      ) : (
                        <span className='text-lg font-black tracking-tight text-ink-400'>
                          {make.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span className='text-xs font-bold leading-tight lg:text-sm'>
                      {make.name}
                    </span>
                    {make.isAvailable ? (
                      <span className='text-[0.7rem] leading-tight text-ink-500'>
                        {make.nbModels} modèle{make.nbModels > 1 ? 's' : ''}
                        {make.minPrice
                          ? ` · dès ${dotNumber(make.minPrice)} DT`
                          : ''}
                        {make.nbDiscontinued > 0 && (
                          <span className='block'>
                            + {make.nbDiscontinued} ancien
                            {make.nbDiscontinued > 1 ? 's' : ''}
                          </span>
                        )}
                      </span>
                    ) : (
                      <DiscontinuedBadge tone='light' />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
