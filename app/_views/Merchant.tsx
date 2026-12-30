import { Metadata } from 'next'
import { cache } from 'react'
import { getCarPosts } from '../../api/services/car-posts.service'
import { getMerchant as fetchMerchant } from '../../api/services/merchants.service'
import MerchantListings from '../_components/autocentral/MerchantListings'
import MerchantHeader from '../_components/MerchantHeader'
import { fromQueryParamsToGetCarPostsFilters } from '../helpers'
import { notFound } from 'next/navigation'
import { AC_URL, NOINDEX_MERCHANT_IDS } from '../_lib/site'

// A real merchant slug is lowercase alphanumerics + hyphens (e.g. "tunisian-cars").
// Anything else is an asset request (favicon.ico, race_flag.svg) or a bot probe
// (wp-login.php, 67.php): skip the API round-trip that would only 404-spam.
const isMerchantSlug = (s?: string): boolean =>
  !!s && /^[a-z0-9-]{1,60}$/.test(s)

// One call per request, shared by generateMetadata and the page: when the API
// is down, the visitor waits for a single timeout instead of two.
const getMerchant = cache(fetchMerchant)

/**
 * Metadata of a seller page (`/[merchantId]`), served on both sites. Its
 * canonical URL is always autocentral.tn (the listings site), so search
 * engines index a single version.
 */
export async function merchantMetadata(
  merchantId: string | undefined
): Promise<Metadata> {
  const url = merchantId ? `${AC_URL}/${merchantId}` : AC_URL
  let merchant
  try {
    merchant =
      merchantId && isMerchantSlug(merchantId)
        ? await getMerchant(merchantId)
        : null
  } catch {
    // API unreachable: fall back to the generic metadata below.
    merchant = null
  }

  if (!merchant) {
    return {
      description: 'Vendeur occasion en Tunisie',
      alternates: { canonical: url }
    }
  }
  const title = `${merchant.name} - voitures d'occasion${
    merchant.regionName ? ` à ${merchant.regionName}` : ''
  } | Autocentral`
  const description = `Toutes les annonces de voitures d'occasion de ${
    merchant.name
  }${merchant.regionName ? ` (${merchant.regionName})` : ''} sur Autocentral.`
  const images = [merchant.avatar || '/autocentral/logo_rect.jpg']
  return {
    title,
    description,
    alternates: { canonical: url },
    ...(NOINDEX_MERCHANT_IDS.includes(merchant.id)
      ? { robots: 'noindex' }
      : {}),
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: 'Autocentral',
      images
    },
    twitter: { card: 'summary', title, description, images }
  }
}

/** Seller page body, shared by both sites (the route files are thin wrappers). */
export default async function MerchantView({
  searchParams,
  params
}: {
  searchParams: Record<string, string | string[] | undefined>
  params: { merchantId: string }
}) {
  const merchant = isMerchantSlug(params.merchantId)
    ? await getMerchant(params.merchantId)
    : null
  // Unknown seller: a real 404 (not an empty 200 page search engines index).
  if (!merchant) notFound()

  const filters = fromQueryParamsToGetCarPostsFilters(searchParams)
  filters.merchantId = merchant.id
  // A seller's page has no time limit, searches included.
  if (filters.q) filters.broaden = true
  // API hiccup on the listings only: keep the seller's page up.
  const posts = await getCarPosts(filters).catch(() => [])

  return (
    <>
      <MerchantHeader merchant={merchant} selectedMake={filters.q} />
      <section
        id='stock'
        className='mx-auto w-[92%] scroll-mt-16 pb-24 pt-8 xl:max-w-6xl md:pb-12'
      >
        <h2 className='text-2xl font-extrabold tracking-tight text-white lg:text-3xl'>
          Le stock
        </h2>
        <MerchantListings
          merchantId={merchant.id}
          initialPosts={posts}
          initialFilters={filters}
          isSearch={Object.keys(searchParams).length > 0}
        />
      </section>
    </>
  )
}
