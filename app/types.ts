export const regionsSelect = [
  {
    value: 'ariana',
    label: 'Ariana'
  },
  {
    value: 'ben-arous',
    label: 'Ben Arous'
  },
  {
    value: 'bizerte',
    label: 'Bizerte'
  },
  {
    value: 'beja',
    label: 'Béja'
  },
  {
    value: 'gabes',
    label: 'Gabès'
  },
  {
    value: 'gafsa',
    label: 'Gafsa'
  },
  {
    value: 'jendouba',
    label: 'Jendouba'
  },
  {
    value: 'kairouan',
    label: 'Kairouan'
  },
  {
    value: 'kasserine',
    label: 'Kasserine'
  },
  {
    value: 'kebili',
    label: 'Kébili'
  },
  {
    value: 'la-manouba',
    label: 'La Manouba'
  },
  {
    value: 'le-kef',
    label: 'Le Kef'
  },
  {
    value: 'mahdia',
    label: 'Mahdia'
  },
  {
    value: 'medenine',
    label: 'Médenine'
  },
  {
    value: 'monastir',
    label: 'Monastir'
  },
  {
    value: 'nabeul',
    label: 'Nabeul'
  },
  {
    value: 'sfax',
    label: 'Sfax'
  },
  {
    value: 'sidi-bouzid',
    label: 'Sidi Bouzid'
  },
  {
    value: 'siliana',
    label: 'Siliana'
  },
  {
    value: 'sousse',
    label: 'Sousse'
  },
  {
    value: 'tataouine',
    label: 'Tataouine'
  },
  {
    value: 'tozeur',
    label: 'Tozeur'
  },
  {
    value: 'tunis',
    label: 'Tunis'
  },
  {
    value: 'zaghouan',
    label: 'Zaghouan'
  }
]

// Values are the canonical strings stored in DB / accepted by the API (kept in
// sync with the API `Fuel` enum and the engine catalog, so engine matching and
// search filters keep working). Use `fuelLabel()` for the French display text.
export enum Fuel {
  ESSENCE = 'Essence',
  DIESEL = 'Diesel',
  ESSENCE_HYBRIDE = 'Essence Hybrid',
  DIESEL_HYBRIDE = 'Diesel Hybrid',
  ELECTRIQUE = 'Electrique'
}

/** Maps a stored fuel value to its French display label. */
export function fuelLabel(fuel?: string | null): string {
  if (!fuel) return ''
  const labels: Record<string, string> = {
    'Essence Hybrid': 'Essence Hybride',
    'Essence Micro Hybrid': 'Essence Hybride',
    'Diesel Hybrid': 'Diesel Hybride',
    'Diesel Micro Hybrid': 'Diesel Hybride',
    'Plug-in Hybrid': 'Hybride rechargeable',
    Hybrid: 'Hybride',
    Electrique: 'Électrique'
  }
  return labels[fuel] ?? fuel
}

export enum Color {
  BLACK = 'Noir',
  WHITE = 'Blanc',
  RED = 'Rouge',
  GREEN = 'Vert',
  BLUE = 'Bleu',
  YELLOW = 'Jaune',
  BROWN = 'Marron',
  GREY = 'Gris'
}

export enum InteriorType {
  LEATHER = 'Cuir',
  LEATHERETTE = 'Similicuir',
  ALCANTARA = 'Alcantara'
}

export const makesWithLogos = [
  'abarth',
  'ac',
  'acura',
  'alfa-romeo',
  'alpina',
  'alpine',
  'aston-martin',
  'audi',
  'bentley',
  'bmw',
  'bugatti',
  'buick',
  'byd',
  'cadillac',
  'chevrolet',
  'citroen',
  'chery',
  'chrysler',
  'cupra',
  'dacia',
  'daewoo',
  'dodge',
  'ds',
  'ferrari',
  'fiat',
  'fisker',
  'ford',
  'geely',
  'genesis',
  'gmc',
  'gwm',
  'haval',
  'honda',
  'hummer',
  'hyundai',
  'infiniti',
  'isuzu',
  'iveco',
  'jaguar',
  'jeep',
  'kia',
  'koenigsegg',
  'lada',
  'lamborghini',
  'lancia',
  'land-rover',
  'lexus',
  'lincoln',
  'lotus',
  'mahindra',
  'maserati',
  'maybach',
  'mercedes',
  'mazda',
  'mclaren',
  'mg',
  'mercury',
  'mitsubishi',
  'nissan',
  'mini',
  'oldsmobile',
  'opel',
  'peugeot',
  'polestar',
  'pontiac',
  'porsche',
  'renault',
  'rimac',
  'rolls-royce',
  'saab',
  'saturn',
  'scion',
  'seat',
  'skoda',
  'smart',
  'spyker',
  'ssangyong',
  'subaru',
  'suzuki',
  'tata',
  'tesla',
  'toyota',
  'volkswagen',
  'volvo'
]
