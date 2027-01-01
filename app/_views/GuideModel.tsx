import Link from 'next/link'
import type { ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faCalculator,
  faCarSide,
  faCircleXmark,
  faMagnifyingGlass,
  faThumbsUp
} from '@fortawesome/free-solid-svg-icons'
import type { GuideModelDetail } from '../../api/services/car-guides.service'
import { makeLogo, sharpImage } from '../../api/services/new-cars.service'
import CarPostCard from '../_components/car-posts/CarPostCard'
import Engines, { More } from '../_components/guides/Engines'
import GuideModelCard from '../_components/guides/GuideModelCard'
import GuideShell from '../_components/guides/GuideShell'
import LinkCard from '../_components/guides/LinkCard'
import { LogoBox } from '../_components/guides/MakeTile'
import VerdictBadge from '../_components/guides/VerdictBadge'
import Label from '../_components/Label'
import { localCarMakeLogoIds } from '../_lib/carMakeLogos'
import { estimationPath } from '../_lib/estimate'
import {
  cheapestFuel,
  generationYears,
  guideAdvice,
  isRecentModel,
  newModelOf,
  priceRange
} from '../_lib/guide'
import { occasionHref, price } from '../_lib/occasion'
import { dotNumber } from '../helpers'
import { fuelLabel } from '../types'

const TAX_SOURCE =
  'https://motors.tn/magazine/guide-pratique-de-lautomobiliste-tunisien/vignette-taxe-de-circulation-prix-et-delais-de-paiement/'

/** A figure of the page: "En occasion / autour de 34 000 DT". */
function Figure({
  label,
  value,
  note
}: {
  label: string
  value?: string
  note?: string
}) {
  if (!value) return null
  return (
    <div className='rounded-2xl bg-ink-50 px-4 py-3 ring-1 ring-ink-100'>
      <dt className='text-xs text-ink-600'>
        <Label>{label}</Label>
      </dt>
      <dd className='mt-0.5 text-base font-extrabold leading-tight lg:text-lg'>
        {value}
        {note && (
          <span className='block text-xs font-medium text-ink-500'>{note}</span>
        )}
      </dd>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='mt-10 lg:mt-14'>
      <h2 className='text-xl font-extrabold tracking-tight lg:text-2xl'>
        {title}
      </h2>
      {children}
    </section>
  )
}

/**
 * Buying guide of a model: which engine to choose, what it costs in Tunisia,
 * the cars for sale. Short words, one idea per block.
 */
export default function GuideModel({ guide }: { guide: GuideModelDetail }) {
  const { make, name, used, posts, taxes, consumptions, reliability } = guide
  const fullName = `${make.name} ${name}`
  const newModel = newModelOf(guide)
  const onSale = guide.newModels.filter((model) => model.isAvailable)
  const advice = guideAdvice(guide)
  const fuelCost = cheapestFuel(guide)
  const estimate = estimationPath({ make: make.name, model: name })

  return (
    <GuideShell
      steps={[
        { name: make.name, path: make.id },
        { name, path: `${make.id}/${guide.slug}` }
      ]}
    >
      {/* ───────── La voiture, ses prix, ses annonces ───────── */}
      <div className='mt-4 grid items-center gap-5 md:grid-cols-2 lg:gap-10'>
        {guide.image && (
          <div className='flex aspect-[16/9] items-center justify-center rounded-3xl bg-ink-50 p-4 md:order-2'>
            <img
              src={sharpImage(guide.image)}
              alt={fullName}
              className='h-full w-full object-contain mix-blend-multiply'
            />
          </div>
        )}
        <div>
          <div className='flex items-center gap-3'>
            <LogoBox
              logo={makeLogo(
                { carMakeId: make.id, logo: make.logo },
                localCarMakeLogoIds()
              )}
              name={make.name}
              className='h-10 w-12 shrink-0 lg:h-12 lg:w-14'
            />
            <h1 className='text-2xl font-extrabold leading-tight tracking-tight lg:text-4xl'>
              {fullName}
            </h1>
          </div>
          <dl className='mt-4 grid grid-cols-2 gap-2.5'>
            <Figure
              label='En occasion'
              value={used?.medianPrice ? price(used.medianPrice) : undefined}
              note='prix courant'
            />
            <Figure
              label='Neuve'
              value={
                newModel?.minPrice
                  ? `${dotNumber(newModel.minPrice)}\u00a0DT`
                  : undefined
              }
              note='à partir de'
            />
            <Figure
              label='Vignette'
              value={priceRange(taxes.map((tax) => tax.price))}
              note='par an'
            />
            <Figure
              label='Carburant'
              value={fuelCost ? `${fuelCost}\u00a0DT` : undefined}
              note='pour 100 km, environ'
            />
          </dl>
          <div className='mt-4 flex flex-wrap gap-2.5'>
            {used && (
              <Link
                href={occasionHref(used.path)}
                className='inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-500 px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-600'
              >
                <FontAwesomeIcon icon={faMagnifyingGlass} className='h-4 w-4' />
                Voir {used.count > 1 ? 'les ' : 'l’'}
                {used.count > 1
                  ? `${dotNumber(used.count)} annonces`
                  : 'annonce'}
              </Link>
            )}
            <Link
              href={estimate}
              rel='nofollow'
              prefetch={false}
              className='inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-ink-100 px-5 py-3.5 text-sm font-bold transition-colors hover:bg-ink-200'
            >
              <FontAwesomeIcon icon={faCalculator} className='h-4 w-4' />
              Estimer la mienne
            </Link>
          </div>
        </div>
      </div>

      {/* ───────── Quel moteur choisir ? ───────── */}
      <Section title='Quel moteur choisir ?'>
        {(advice.good.length > 0 || advice.bad.length > 0) && (
          <dl className='mt-4 grid gap-2.5 text-sm font-bold leading-snug md:grid-cols-2 lg:text-base'>
            {advice.good.length > 0 && (
              <div className='flex gap-3 rounded-2xl bg-[#e7f6ec] p-4 text-[#0f4d26]'>
                <FontAwesomeIcon icon={faThumbsUp} className='h-5 w-5' />
                <div>
                  <dt>À choisir d&apos;abord</dt>
                  {advice.good.map((engine) => (
                    <dd key={engine} className='font-medium'>
                      {engine}
                    </dd>
                  ))}
                </div>
              </div>
            )}
            {advice.bad.length > 0 && (
              <div className='flex gap-3 rounded-2xl bg-[#fde8e8] p-4 text-[#861212]'>
                <FontAwesomeIcon icon={faCircleXmark} className='h-5 w-5' />
                <div>
                  <dt>
                    <Label>À éviter</Label>
                  </dt>
                  {advice.bad.map((engine) => (
                    <dd key={engine} className='font-medium'>
                      {engine}
                    </dd>
                  ))}
                </div>
              </div>
            )}
          </dl>
        )}
        {reliability.length === 0 && (
          <p className='mt-4 rounded-2xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700 lg:text-base'>
            {isRecentModel(guide)
              ? `La ${fullName} est encore récente : on ne sait pas si ses moteurs durent longtemps. Demandez la durée de la garantie et le prix des pièces avant d'acheter.`
              : `Nous n'avons pas encore d'avis sûr sur les moteurs de la ${fullName}. Faites contrôler la voiture par un mécanicien avant de payer.`}
          </p>
        )}
        {reliability.length + guide.commonEngines.length > 0 && (
          <Engines guide={guide} />
        )}
      </Section>

      {/* ───────── Les annonces ───────── */}
      {used && posts.length > 0 && (
        <Section title={`${fullName} à vendre`}>
          <ul className='mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {posts.map((post) => (
              <CarPostCard key={post.id} post={post} />
            ))}
          </ul>
          <div className='mt-6 flex justify-center'>
            <Link
              href={occasionHref(used.path)}
              className='inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-600'
            >
              Toutes les {fullName} d&apos;occasion
              <FontAwesomeIcon icon={faArrowRight} className='h-3.5 w-3.5' />
            </Link>
          </div>
        </Section>
      )}

      {/* ───────── Combien ça coûte ? ───────── */}
      {(taxes.length > 0 || consumptions.length > 0) && (
        <Section title='Combien ça coûte ?'>
          <div className='mt-4 grid gap-3 md:grid-cols-2 lg:gap-4'>
            {taxes.length > 0 && (
              <div className='rounded-2xl p-4 ring-1 ring-ink-200 lg:p-5'>
                <h3 className='font-extrabold'>
                  <Label>Vignette</Label> 2027
                </h3>
                <dl className='mt-2 divide-y divide-ink-100 text-sm'>
                  {taxes.map(({ fuel, cv, price: tax }) => (
                    <div
                      key={`${fuel}${cv}`}
                      className='flex justify-between gap-3 py-2'
                    >
                      <dt className='text-ink-700'>
                        <Label>{fuelLabel(fuel)}</Label> {cv} CV
                      </dt>
                      <dd className='font-bold'>{priceRange([tax])} par an</dd>
                    </div>
                  ))}
                </dl>
                <p className='mt-2 text-xs text-ink-500'>
                  Le nombre de CV est écrit sur la carte grise.{' '}
                  <a
                    href={TAX_SOURCE}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='underline-offset-2 hover:underline'
                  >
                    Source : motors.tn
                  </a>
                </p>
              </div>
            )}
            {consumptions.length > 0 && (
              <div className='rounded-2xl p-4 ring-1 ring-ink-200 lg:p-5'>
                <h3 className='font-extrabold'>
                  <Label>Carburant</Label>
                </h3>
                <dl className='mt-2 divide-y divide-ink-100 text-sm'>
                  {consumptions.map(({ fuel, liters, cost }) => (
                    <div key={fuel} className='flex justify-between gap-3 py-2'>
                      <dt className='text-ink-700'>
                        <Label>{fuelLabel(fuel)}</Label>,{' '}
                        {String(liters).replace('.', ',')} L aux 100 km
                      </dt>
                      <dd className='shrink-0 font-bold'>environ {cost} DT</dd>
                    </div>
                  ))}
                </dl>
                <p className='mt-2 text-xs text-ink-500'>
                  Chiffres du constructeur pour la version neuve. En ville,
                  c&apos;est souvent plus. Prix à la pompe de décembre 2026.
                </p>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ───────── Neuve ───────── */}
      {onSale.length > 0 && (
        <Section title='Et neuve ?'>
          <div className='mt-4 grid gap-3 md:grid-cols-2'>
            {onSale.map((model) => (
              <LinkCard
                key={`${model.makeId}/${model.slug}`}
                href={`/neuf/${model.makeId}/${model.slug}`}
                icon={faCarSide}
                image={model.image}
                title={`${make.name} ${model.name} neuve`}
              >
                {model.minPrice
                  ? `À partir de ${dotNumber(model.minPrice)} DT`
                  : 'Voir les versions'}
              </LinkCard>
            ))}
          </div>
        </Section>
      )}

      {guide.generations.length > 0 && (
        <div className='mt-10'>
          <More title={`Tous les moteurs de la ${fullName}`}>
            {guide.generations.map((generation) => (
              <div key={generation.fromYear ?? 0} className='mt-3'>
                <h3 className='text-sm font-bold'>
                  {generationYears(generation)}
                </h3>
                <ul className='mt-1 divide-y divide-ink-100 text-sm'>
                  {generation.engines.map((engine) => (
                    <li
                      key={engine.id}
                      className='flex items-center justify-between gap-3 py-2'
                    >
                      <span>
                        {engine.name}
                        <span className='text-ink-500'>
                          {[
                            '',
                            engine.fuel && fuelLabel(engine.fuel),
                            engine.hp && `${engine.hp} ch`
                          ]
                            .filter((part) => part !== undefined)
                            .join(' · ')}
                        </span>
                      </span>
                      {engine.verdict && (
                        <VerdictBadge verdict={engine.verdict} />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </More>
        </div>
      )}

      {guide.otherModels.length > 0 && (
        <Section title={`Autres modèles ${make.name}`}>
          <ul className='mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4'>
            {guide.otherModels.map((model) => (
              <li key={model.slug}>
                <GuideModelCard makeId={make.id} model={model} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </GuideShell>
  )
}
