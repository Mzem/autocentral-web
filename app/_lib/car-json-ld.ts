import type { CarPost } from '../../api/services/car-posts.service'
import { AC_URL } from './site'

/** JSON safe inside a `<script>`: an ad's text could hold "</script>". */
const scriptJson = (value: unknown): string =>
  JSON.stringify(value).replace(/</g, '\\u003c')

/**
 * schema.org Car of a listing, for search engines and AI assistants: only what
 * the page shows. No price: no offer (an offer without a price is invalid). A
 * private seller is not named.
 */
export function carJsonLd(
  post: CarPost,
  name: string,
  description: string
): string {
  const url = `${AC_URL}/annonces/${post.id}`
  return scriptJson({
    '@context': 'https://schema.org',
    '@type': 'Car',
    '@id': url,
    url,
    name,
    description,
    image: post.images?.length ? post.images.slice(0, 10) : undefined,
    brand: post.make ? { '@type': 'Brand', name: post.make } : undefined,
    model: post.model || undefined,
    vehicleModelDate: post.year ? String(post.year) : undefined,
    mileageFromOdometer:
      post.km != null
        ? { '@type': 'QuantitativeValue', value: post.km, unitCode: 'KMT' }
        : undefined,
    fuelType: post.fuel || undefined,
    vehicleTransmission: post.gearbox || undefined,
    itemCondition: 'https://schema.org/UsedCondition',
    offers: post.price
      ? {
          '@type': 'Offer',
          url,
          price: post.price,
          priceCurrency: 'TND',
          itemCondition: 'https://schema.org/UsedCondition',
          availability: post.isExpired
            ? 'https://schema.org/SoldOut'
            : 'https://schema.org/InStock',
          seller:
            post.merchant?.isShop && post.merchant.name
              ? { '@type': 'AutoDealer', name: post.merchant.name }
              : undefined
        }
      : undefined
  })
}
