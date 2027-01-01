import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import {
  CarPost,
  getCarPost as fetchCarPost,
  getOldCarPostPage
} from '../../api/services/car-posts.service'
import { getOccasionLinks } from '../../api/services/occasion.service'
import OccasionLinks from '../_components/autocentral/OccasionLinks'
import CarPostDetail from '../_components/tunisiancars/CarPostDetail'
import { carJsonLd } from '../_lib/car-json-ld'
import { occasionHref, occasionLabel } from '../_lib/occasion'
import { AC_URL } from '../_lib/site'
import { dotNumber } from '../helpers'
import { fuelLabel } from '../types'

// One call per request, shared by generateMetadata and the page: when the API
// is down, the visitor waits for a single timeout instead of two.
const getCarPost = cache(fetchCarPost)

const SITE_NAME = 'Autocentral'
const SHARE_IMAGE = '/autocentral/logo_rect.jpg'

// Reject junk ids (bot probes like xmlrpc.php, stray "null"/"toyota-", path
// chars) before the API call - they only ever produce a wasteful 404.
const isCarPostId = (s?: string): boolean =>
  !!s &&
  s !== 'null' &&
  s !== 'undefined' &&
  !/[./\\]/.test(s) &&
  s.length <= 80

const postName = (post: CarPost): string =>
  post.title ||
  [post.make, post.model, post.year].filter(Boolean).join(' ') ||
  "Voiture d'occasion"

const postDescription = (post: CarPost): string =>
  [
    postName(post),
    post.price ? `${dotNumber(post.price)} DT` : null,
    post.km != null ? `${dotNumber(post.km)} km` : null,
    post.fuel ? fuelLabel(post.fuel) : null,
    post.gearbox,
    post.region?.name,
    "voiture d'occasion en Tunisie"
  ]
    .filter(Boolean)
    .join(' · ')

/** Metadata of a listing page (`autocentral.tn/annonces/[id]`). */
export async function annonceMetadata(
  id: string | undefined
): Promise<Metadata> {
  const url = id ? `${AC_URL}/annonces/${id}` : AC_URL
  let post
  try {
    post = id && isCarPostId(id) ? await getCarPost(id) : null
  } catch {
    // API unreachable: transient, so no "introuvable"/noindex. The page body
    // hits the same error and shows the error boundary.
    return { title: SITE_NAME, alternates: { canonical: url } }
  }

  if (!post) {
    return { title: `Annonce introuvable | ${SITE_NAME}`, robots: 'noindex' }
  }

  const title = `${postName(post)} | ${SITE_NAME}`
  const description = postDescription(post)
  const images = [post.images[0] || SHARE_IMAGE]
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: SITE_NAME,
      images
    },
    twitter: { card: 'summary_large_image', title, description, images }
  }
}

/**
 * Full listing page (direct visit / refresh). In-app navigation shows the same
 * `CarPostDetail` inside the intercepting-route modal instead.
 */
export default async function AnnonceDetail({ id }: { id: string }) {
  const post = isCarPostId(id) ? await getCarPost(id) : null

  if (!post) {
    // Too old to be shown: search engines and shared links go on with the cars
    // of the same model.
    const page = isCarPostId(id) ? await getOldCarPostPage(id) : undefined
    if (page !== undefined) permanentRedirect(occasionHref(page))
    // Unknown / deleted listing: a real 404 (search engines were indexing the
    // "introuvable" page as a duplicate with its own canonical).
    notFound()
  }

  const links = await getOccasionLinks({
    make: post.make,
    model: post.model,
    regionId: post.region?.id
  })

  return (
    <div className='mt-14 min-h-screen bg-white text-ink-950 lg:mt-16'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: carJsonLd(post, postName(post), postDescription(post))
        }}
      />
      <CarPostDetail post={post} />
      <div className='mx-auto w-full max-w-2xl px-4 pb-10'>
        <OccasionLinks title='Voir aussi' links={links} label={occasionLabel} />
      </div>
    </div>
  )
}
