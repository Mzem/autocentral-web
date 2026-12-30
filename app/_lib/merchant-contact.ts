import type { Merchant } from '../../api/services/merchants.service'

const LANDLINE_RE = /^\+216[37]/

/** The number to write to on WhatsApp (digits only): the first mobile. */
export function whatsappNumber(
  phones: (string | undefined)[]
): string | undefined {
  const mobile = phones.find((phone) => phone && !LANDLINE_RE.test(phone))
  return mobile?.replace(/\D/g, '')
}

/** Numbers of a seller, and the one to write to on WhatsApp (a mobile). */
export function merchantContact(merchant: Merchant): {
  phones: string[]
  whatsapp?: string
} {
  const phones = merchant.phones ?? (merchant.phone ? [merchant.phone] : [])
  return { phones, whatsapp: whatsappNumber(phones) }
}

/** "+21622333444" → "22 333 444" */
export const displayPhone = (phone: string): string =>
  phone.replace('+216', '').replace(/^(\d{2})(\d{3})(\d{3})$/, '$1 $2 $3')
