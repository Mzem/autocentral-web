import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faCar,
  faScrewdriverWrench,
  faCartShopping,
  faMagnifyingGlass,
  faCalculator,
  faGavel,
  faCarSide
} from '@fortawesome/free-solid-svg-icons'
import { TC_MESSENGER_URL, TC_WHATSAPP_URL } from './site'

export type NavLink = {
  href: string
  label: string
  /** Shorter label for narrow screens (falls back to `label`). */
  short?: string
  icon: IconDefinition
}

/**
 * Tunisian Cars primary navigation - single source of truth shared by its
 * header and footer so they always stay in sync.
 */
export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'Atelier', icon: faScrewdriverWrench },
  { href: '/vente', label: 'Vente', icon: faCar },
  { href: '/produits', label: 'Boutique', icon: faCartShopping }
]

/** Extra links shown in the header only when a merchant is logged in. */
export const ADMIN_NAV_LINKS: NavLink[] = []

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

// Tunisian Cars contact channels (header + footer).
export const CONTACT_URL = TC_MESSENGER_URL
export const WHATSAPP_URL = TC_WHATSAPP_URL
