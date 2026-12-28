import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faMagnifyingGlass,
  faCalculator,
  faGavel,
  faCarSide
} from '@fortawesome/free-solid-svg-icons'

export type NavLink = {
  href: string
  label: string
  /** Shorter label for narrow screens (falls back to `label`). */
  short?: string
  icon: IconDefinition
}

/**
 * Autocentral (autocentral.tn) navigation: the search engine, the price
 * estimate, the new-car prices and the auctions.
 */
export const AC_NAV_LINKS: NavLink[] = [
  {
    href: '/annonces',
    label: 'Moteur de recherche',
    short: 'Recherche',
    icon: faMagnifyingGlass
  },
  {
    href: '/estimation',
    label: 'Estimer mon véhicule',
    short: 'Estimer',
    icon: faCalculator
  },
  { href: '/neuf', label: 'Prix du neuf', short: 'Neuf', icon: faCarSide },
  { href: '/encheres', label: 'Enchères', icon: faGavel }
]

/**
 * Autocentral entries actually shown: "Enchères" only while at least one
 * auction is open (the page itself stays reachable, it just isn't advertised).
 */
export const acNavLinks = (hasAuctions: boolean): NavLink[] =>
  hasAuctions
    ? AC_NAV_LINKS
    : AC_NAV_LINKS.filter((link) => link.href !== '/encheres')
