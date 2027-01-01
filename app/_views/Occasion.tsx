import { Fragment } from 'react'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBookOpen,
  faCarSide,
  faMagnifyingGlass
} from '@fortawesome/free-solid-svg-icons'
import type { OccasionPage } from '../../api/services/occasion.service'
import Label from '../_components/Label'
import OccasionLinks from '../_components/autocentral/OccasionLinks'
import LinkCard from '../_components/guides/LinkCard'
import CarPostCard from '../_components/car-posts/CarPostCard'
import OtherSitesDivider from '../_components/car-posts/OtherSitesDivider'
import { guideHref } from '../_lib/guide'
import {
  inRegion,
  mileage,
  occasionBreadcrumb,
  occasionHref,
  occasionTexts,
  price
} from '../_lib/occasion'
import { AC_URL } from '../_lib/site'
import { breadcrumbJsonLd } from '../_lib/site-metadata'
import { dotNumber } from '../helpers'

/** A figure of the page: "Prix médian / 34 000 DT". */
function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className='rounded-xl bg-ink-50 px-4 py-3 ring-1 ring-ink-100'>
      <dt className='text-xs text-ink-500'>
        <Label>{label}</Label>
      </dt>
      <dd className='mt-0.5 text-base font-extrabold lg:text-lg'>{value}</dd>
    </div>
  )
}

function PageLink({
  path,
  page,
  children
}: {
  path: string
  page: number
  children: string
}) {
  return (
    <Link
      href={`${occasionHref(path)}${page > 1 ? `?page=${page}` : ''}`}
      rel={children.includes('suivante') ? 'next' : 'prev'}
      className='rounded-xl bg-ink-100 px-5 py-3 text-sm font-semibold transition-colors hover:bg-ink-200'
    >
      {children}
    </Link>
  )
}

/**
 * Used cars of a make, a model and / or a region (`/occasion/…`): what they
 * cost, the ads, and links to the neighbour pages.
 */
export default function Occasion({
  page,
  pageNumber
}: {
  page: OccasionPage
  pageNumber: number
}) {
  const { make, model, region, guidePath, newModel } = page
  const { h1, summary } = occasionTexts(page, pageNumber)
  const breadcrumb = occasionBreadcrumb(page)
  const where = inRegion(region?.name)
  const cars = [make?.name, model?.name].filter(Boolean).join(' ')
  // The partner listings come first, over all the pages.
  const firstOther = page.posts.findIndex((post) => !post.isPartner)

  const links = (
    <>
      <OccasionLinks
        title={`Par marque ${where}`}
        links={page.makes}
        label={(link) => link.make!}
      />
      <OccasionLinks
        title={
          model
            ? `Autres modèles ${make!.name} ${where}`
            : `${
                make ? `Modèles ${make.name}` : 'Modèles les plus proposés'
              } ${where}`
        }
        links={page.models}
        label={(link) => `${link.make} ${link.model}`}
      />
      <OccasionLinks
        title={
          region
            ? `${cars || "Voitures d'occasion"} dans les autres régions`
            : `${cars || "Voitures d'occasion"} par ville`
        }
        links={page.regions}
        label={(link) => link.region!}
      />
    </>
  )

  return (
    <div className='min-h-screen w-full bg-white pb-12 text-ink-950'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd(
            breadcrumb.map(({ name, path }) => ({
              name,
              url: AC_URL + occasionHref(path)
            }))
          )
        }}
      />
      {/* Black strip under the fixed (translucent) header. */}
      <div className='h-14 bg-black lg:h-16' />
      <div className='mx-auto w-[92%] xl:max-w-6xl'>
        <nav
          aria-label="Fil d'Ariane"
          className='flex flex-wrap items-center gap-x-1.5 pt-4 text-xs text-ink-500'
        >
          {breadcrumb.map(({ name, path }, index) =>
            index === breadcrumb.length - 1 ? (
              <span key={path}>
                <Label>{name}</Label>
              </span>
            ) : (
              <span key={path} className='inline-flex gap-x-1.5'>
                <Link href={occasionHref(path)} className='hover:underline'>
                  <Label>{name}</Label>
                </Link>
                <span aria-hidden='true'>›</span>
              </span>
            )
          )}
        </nav>

        <h1 className='mt-2 text-xl font-extrabold leading-tight tracking-tight lg:text-3xl'>
          {h1}
        </h1>
        <p className='mt-2 max-w-3xl text-sm leading-relaxed text-ink-700 lg:text-base'>
          {summary}
        </p>

        {page.medianPrice && page.lowPrice && page.highPrice && (
          <dl className='mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4'>
            <Figure label='Annonces' value={dotNumber(page.count) ?? ''} />
            <Figure label='Prix médian' value={price(page.medianPrice)} />
            <Figure
              label='La moitié entre'
              value={`${price(page.lowPrice)} et ${price(page.highPrice)}`}
            />
            {page.medianKm && (
              <Figure
                label='Kilométrage médian'
                value={mileage(page.medianKm)}
              />
            )}
          </dl>
        )}

        {(guidePath || newModel) && (
          <div className='mt-4 grid gap-3 md:grid-cols-2'>
            {guidePath && (
              <LinkCard
                href={guideHref(guidePath)}
                icon={faBookOpen}
                title={`${cars} : lisez avant d'acheter`}
              >
                Quel moteur choisir, quoi vérifier, la vignette
              </LinkCard>
            )}
            {newModel && (
              <LinkCard
                href={`/neuf/${newModel.makeId}/${newModel.slug}`}
                icon={faCarSide}
                image={newModel.image}
                title={`${make!.name} ${newModel.name} neuve`}
              >
                {newModel.minPrice
                  ? `À partir de ${dotNumber(newModel.minPrice)} DT`
                  : 'Voir les versions'}
              </LinkCard>
            )}
          </div>
        )}

        {/* The entry page is mostly a directory: its links come first. */}
        {!page.path && links}

        <h2 className='mt-10 text-lg font-extrabold tracking-tight lg:text-xl'>
          Dernières annonces
        </h2>
        <ul className='mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {page.posts.map((post, index) => (
            <Fragment key={post.id}>
              {index === firstOther && <OtherSitesDivider />}
              <CarPostCard post={post} priority={index === 0} />
            </Fragment>
          ))}
        </ul>

        <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
          {pageNumber > 1 && (
            <PageLink path={page.path} page={pageNumber - 1}>
              Page précédente
            </PageLink>
          )}
          {pageNumber < page.pageCount && (
            <PageLink path={page.path} page={pageNumber + 1}>
              Page suivante
            </PageLink>
          )}
          {/* The search engine has no region criterion to carry over. */}
          {!region && (
            <Link
              href={
                cars ? `/annonces?q=${encodeURIComponent(cars)}` : '/annonces'
              }
              className='inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500'
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} className='h-4 w-4' />
              Affiner la recherche
            </Link>
          )}
        </div>

        {page.years.length > 1 && (
          <section className='mt-10 lg:mt-12'>
            <h2 className='text-lg font-extrabold tracking-tight lg:text-xl'>
              Prix d&apos;une {cars} d&apos;occasion par année
            </h2>
            <table className='mt-4 w-full max-w-xl text-left text-sm'>
              <thead className='text-xs text-ink-500'>
                <tr>
                  <th className='py-2 font-medium'>Année</th>
                  <th className='py-2 font-medium'>Prix médian</th>
                  <th className='py-2 font-medium'>Annonces avec prix</th>
                </tr>
              </thead>
              <tbody>
                {page.years.map((year) => (
                  <tr key={year.year} className='border-t border-ink-100'>
                    <td className='py-2 font-semibold'>{year.year}</td>
                    <td className='py-2 font-semibold'>
                      {price(year.medianPrice)}
                    </td>
                    <td className='py-2 text-ink-600'>{year.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className='mt-3 text-xs text-ink-500'>
              Prix demandés dans les annonces, pas les prix de vente réels.
            </p>
          </section>
        )}

        {page.path && links}
      </div>
    </div>
  )
}
