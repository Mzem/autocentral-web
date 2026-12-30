import type { Merchant } from '../../api/services/merchants.service'

const LANDLINE_RE = /^\+216[37]/

/** Numbers of a seller, and the one to write to on WhatsApp (a mobile). */
export function merchantContact(merchant: Merchant): {
  phones: string[]
  whatsapp?: string
} {
  const phones = merchant.phones ?? (merchant.phone ? [merchant.phone] : [])
  const mobile = phones.find((phone) => !LANDLINE_RE.test(phone))
  return { phones, whatsapp: mobile?.replace(/\D/g, '') }
}

/** "+21622333444" → "22 333 444" */
export const displayPhone = (phone: string): string =>
  phone.replace('+216', '').replace(/^(\d{2})(\d{3})(\d{3})$/, '$1 $2 $3')
