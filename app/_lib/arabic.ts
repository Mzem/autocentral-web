/**
 * Labels that Google Translate gets wrong in Arabic when it reads them alone
 * ("Neuf" → nine, "Automatique" → equation, "Seat" → chair), with the right
 * wording. Shown by `Label` on a translated page only.
 */
const ARABIC: Record<string, string> = {
  // Menu
  Neuf: 'جديد',
  'Prix du neuf': 'أسعار السيارات الجديدة',
  Occasion: 'سيارات مستعملة',
  Vendeurs: 'البائعون',
  Partager: 'مشاركة',
  // Criteria
  Essence: 'بنزين',
  'Essence Hybride': 'هجين بنزين',
  'Diesel Hybride': 'هجين ديزل',
  Boîte: 'علبة السرعات',
  Auto: 'أوتوماتيك',
  Automatique: 'أوتوماتيك',
  Manuelle: 'يدوية',
  Toutes: 'الكل',
  Tous: 'الكل',
  Particulier: 'شخص عادي',
  Historique: 'الملكية',
  'Première main': 'المالك الأول',
  Puissance: 'القوة الجبائية',
  Motorisation: 'المحرك',
  // Prices of a model
  'La moitié entre': 'نصف الإعلانات بين',
  // Buying guides
  "Guide d'achat": 'دليل الشراء',
  Fiable: 'موثوق',
  Correct: 'مقبول',
  Attention: 'انتبه',
  'À éviter': 'تجنّبه',
  'En occasion': 'مستعملة',
  Neuve: 'جديدة',
  Vignette: 'معلوم الجولان',
  Carburant: 'الوقود',
  // Makes that are also words
  Alpine: 'ألبين',
  Dodge: 'دودج',
  Genesis: 'جينيسيس',
  Lotus: 'لوتس',
  MAN: 'مان',
  Seat: 'سيات',
  Smart: 'سمارت'
}

export const arabicLabel = (label: string): string | undefined =>
  Object.prototype.hasOwnProperty.call(ARABIC, label)
    ? ARABIC[label]
    : undefined
