import { AC_URL } from './site'

/** Page where a seller manages an ad sent without an account. */
export const MY_AD_PATH = '/mon-annonce'

/** Header of the key of a personal link, from the page to the API. */
export const AD_TOKEN_HEADER = 'x-ad-token'

/** An ad as its seller manages it. */
export type OwnerAd = {
  id: string
  /** "sold" is still listed on the site, the next two are not. */
  state: 'online' | 'sold' | 'hidden' | 'deleted'
  make?: string
  model?: string
  year?: number
  km?: number
  price?: number
  description?: string
  image?: string
}

/** A published ad in the list of the admin. */
export type PublishedAd = OwnerAd & {
  phone?: string
  region?: string
  publishedAt: string
  /** It has a personal link already: a new one replaces it. */
  hasLink: boolean
}

export const STATE_LABELS: Record<OwnerAd['state'], string> = {
  online: 'En ligne',
  sold: 'Vendue',
  hidden: 'Masquée',
  deleted: 'Supprimée'
}

/** The key is after the #: browsers never send it, so no log can hold it. */
export const ownerLinkUrl = (token: string): string =>
  `${AC_URL}${MY_AD_PATH}#${token}`

/** WhatsApp conversation with the seller, the message ready to be sent. */
export const ownerLinkWhatsappUrl = (ad: {
  id: string
  car: string
  phone: string
  token: string
}): string =>
  `https://wa.me/${ad.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Votre annonce *${ad.car}* est en ligne sur Autocentral.tn :
${AC_URL}/annonces/${ad.id}

Pour changer le prix, la marquer vendue ou la supprimer, voici votre lien personnel :
${ownerLinkUrl(ad.token)}

Gardez ce lien pour vous : toute personne qui l'a peut modifier votre annonce.`
  )}`
