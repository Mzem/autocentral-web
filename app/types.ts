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

export const carModels = [
  {
    make: 'Audi',
    models: [
      'A1',
      'A2',
      'A3',
      'A4',
      'A5',
      'A6',
      'A7',
      'A8',
      'E-Tron',
      'e-tron GT',
      'Q2',
      'Q3',
      'Q4 E-tron',
      'Q5',
      'Q7',
      'Q8',
      'R8',
      'RS3',
      'RS4',
      'RS5',
      'RS6',
      'RS7',
      'RSQ3',
      'RSQ8',
      'S1',
      'S3',
      'S4',
      'S5',
      'S6',
      'S7',
      'S8',
      'SQ2',
      'SQ5',
      'SQ7',
      'SQ8',
      'TT',
      'TT RS',
      'TT S'
    ]
  },
  {
    make: 'BMW',
    models: [
      '1M',
      '2-Active Tourer',
      'i4',
      'i5',
      'i7',
      'i8',
      'iX',
      'iX1',
      'iX3',
      'M2',
      'M3',
      'M4',
      'M5',
      'M6',
      'M8',
      'Serie 1',
      'Serie 2',
      'Serie 2 Gran Coupé',
      'Serie 3',
      'Serie 3 GT',
      'Serie 4',
      'Serie 4 Gran Coupé',
      'Serie 5',
      'Serie 5 GT',
      'Serie 6',
      'Serie 6 Gran Coupé',
      'Serie 6 GT',
      'Serie 7',
      'Serie 8',
      'X1',
      'X2',
      'X3',
      'X3M',
      'X4',
      'X4M',
      'X5',
      'X5 M',
      'X6',
      'X6 M',
      'X7',
      'XM',
      'Z1',
      'Z3',
      'Z4',
      'Z8'
    ]
  },
  {
    make: 'Mercedes',
    models: [
      'Classe A',
      'AMG GT',
      'AMG GT - 4 door',
      'AMG Project One',
      'Classe B',
      'Classe C',
      'Citan',
      'CL',
      'CLA',
      'CLC',
      'CLK',
      'CLS',
      'Classe E',
      'EQA',
      'EQB',
      'EQC',
      'EQE',
      'EQS',
      'EQV',
      'Classe G',
      'GL',
      'GLA',
      'GLB',
      'GLC',
      'GLE',
      'GLK',
      'GLS',
      'Maybach',
      'ML',
      'R',
      'S',
      'SL',
      'SLC',
      'SLK',
      'SLR',
      'SLS',
      'Sprinter',
      'T',
      'V',
      'Vaneo',
      'Viano',
      'Vito',
      'X'
    ]
  },
  {
    make: 'Renault',
    models: [
      'Alaskan',
      'Arkana',
      'Austral',
      'Avantime',
      'Captur / QM3',
      'Clio',
      'Espace',
      'Express',
      'Fluence',
      'Kadjar',
      'Kangoo',
      'Kangoo Z.E / E',
      'Koleos',
      'Kwid',
      'Laguna',
      'Latitude',
      'Mascott',
      'Master',
      'Maxity',
      'Megane',
      'Modus',
      'R5',
      'Scenic',
      'Talisman',
      'Trafic',
      'Triber',
      'Twingo',
      'Vel Satis',
      'Wind',
      'Zoé'
    ]
  },
  {
    make: 'Seat',
    models: [
      'Alhambra',
      'Altea',
      'Altea XL',
      'Arona',
      'Ateca',
      'Cordoba',
      'Exeo',
      'Ibiza',
      'Leon',
      'Mii',
      'Tarraco',
      'Toledo'
    ]
  },
  {
    make: 'Toyota',
    models: [
      'Agya',
      'Auris',
      'Avalon',
      'Avensis',
      'Aygo',
      'Camry',
      'Century Royale',
      'C-HR',
      'Corolla',
      'Crown',
      'FJ Cruiser',
      'Fortuner',
      'GR86',
      'GT86',
      'Harrier',
      'HiAce',
      'Highlander',
      'Hilux',
      'Innova',
      'IQ',
      'Landcruiser',
      'Prado',
      'Prius',
      'Prius+',
      'ProAce',
      'ProAce City',
      'Sequoia',
      'Sienna',
      'Supra',
      'Tacoma',
      'Tundra',
      'Urban Cruiser',
      'Venza',
      'Verso-S',
      'Yaris'
    ]
  },
  {
    make: 'Volkswagen',
    models: [
      'Amarok',
      'Ameo',
      'Arteon',
      'Atlas',
      'Bora',
      'Caddy',
      'Coccinelle / Beetle',
      'Crafter',
      'Eos',
      'Fox',
      'Gol',
      'Golf',
      'Golf Sportvan',
      'Gran Lavida',
      'ID.3',
      'ID.4',
      'ID.5',
      'ID.Buzz',
      'Jetta',
      'Lamando',
      'Lavida',
      'LT',
      'Lupo',
      'Magotan',
      'New Beetle',
      'Passat',
      'Passat CC',
      'Phaeton',
      'Polo',
      'Sagitar',
      'Scirocco',
      'Sharan',
      'Suran',
      'Taigo',
      'T-Cross',
      'Teramont',
      'Tiguan',
      'Touareg',
      'Touran',
      'Transporter / Multivan',
      'T-Roc',
      'Up!',
      'Vento',
      'Viloran'
    ]
  },
  {
    make: 'Abarth',
    models: ['124', '500', 'Punto']
  },
  {
    make: 'Alfa Romeo',
    models: [
      '147',
      '156',
      '159',
      '166',
      '4C',
      '8C',
      'Brera',
      'CrossWagon',
      'Giulia',
      'Giulietta',
      'GT',
      'MiTo',
      'Spider',
      'Stelvio',
      'Tonale'
    ]
  },
  {
    make: 'Alpina',
    models: [
      'B3',
      'B3 S',
      'B4',
      'B4 S',
      'B5',
      'B5 GT',
      'B6',
      'B6 S',
      'B7',
      'B8',
      'D3',
      'D3 S',
      'D5 S',
      'XB7',
      'XD3',
      'XD4'
    ]
  },
  {
    make: 'Alpine',
    models: ['A110', 'A290']
  },
  {
    make: 'Aston Martin',
    models: [
      'DB11',
      'DB12',
      'DB9',
      'DBS',
      'DBS Superleggera',
      'DBX',
      'One-77',
      'Rapide',
      'V12 Vantage',
      'V12 Zagato',
      'V8 Vantage',
      'Vanquish',
      'Vantage',
      'Virage'
    ]
  },
  {
    make: 'Bentley',
    models: [
      'Bentayga',
      'Continental Flying Spur',
      'Continental GT',
      'Continental GT3-R',
      'Continental GTC',
      'Continental GT Speed',
      'Continental GT Supersports',
      'Mulsanne'
    ]
  },
  {
    make: 'Bugatti',
    models: ['Chiron', 'La voiture noire', 'Veyron']
  },
  {
    make: 'Buick',
    models: ['Ankela', 'Encore', 'Excelle', 'Lacrosse', 'Regal']
  },
  {
    make: 'BYD',
    models: ['Dolphin', 'ETP3', 'Seagull']
  },
  {
    make: 'Cadillac',
    models: ['ATS', 'BLS', 'CT6', 'CTS', 'Escalade', 'SRX', 'XT4', 'XTS']
  },
  {
    make: 'Chevrolet',
    models: [
      'Aveo',
      'Beat',
      'Camaro',
      'Captiva',
      'Colorado',
      'Corvette',
      'Cruze',
      'Epica',
      'Equinox',
      'Express',
      'Impala',
      'Lacetti',
      'Malibu',
      'Nubira',
      'Onix',
      'Orlando',
      'Prisma',
      'S10',
      'Silverado',
      'Sonic',
      'Spark',
      'Suburban',
      'Tahoe',
      'Trailblazer',
      'Traverse',
      'Trax'
    ]
  },
  {
    make: 'Chrysler',
    models: [
      '200',
      '300C',
      'Aspen',
      'Crossfire',
      'Dart',
      'Grand voyager',
      'PT Cruiser',
      'Sebring',
      'Voyager'
    ]
  },
  {
    make: 'Citroen',
    models: [
      'Berlingo',
      'C1',
      'C2',
      'C3',
      'C3 Aircross',
      'C4',
      'C4 AirCross',
      'C4 Cactus',
      'C4 Picasso',
      'C4 Space Tourer',
      'C5',
      'C5 aircross',
      'C6',
      'C8',
      'C-Crosser',
      'C-Elysée',
      'DS3',
      'DS3 Crossback',
      'DS4',
      'DS5',
      'DS7 Crossback',
      'DS9',
      'Evasion',
      'Jumper',
      'Jumpy',
      'Nemo',
      'Picasso',
      'Saxo',
      'SpaceTourer',
      'Xantia',
      'Xsara'
    ]
  },
  {
    make: 'Cupra',
    models: ['Ateca', 'Born', 'Formentor', 'Leon']
  },
  {
    make: 'Dacia',
    models: [
      'Dokker',
      'Duster',
      'Jogger',
      'Lodgy',
      'Logan',
      'Sandero',
      'Spring'
    ]
  },
  {
    make: 'Dodge',
    models: [
      'Avenger',
      'Caliber',
      'Challenger',
      'Charger',
      'Dakota',
      'Durango',
      'Journey',
      'Magnum',
      'Nitro',
      'Ram',
      'Viper'
    ]
  },
  {
    make: 'DS',
    models: ['3', '3 Crossback', '4', '5', 'DS7 Crossback', 'DS9']
  },
  {
    make: 'Ferrari',
    models: [
      '296 GTB/GTS',
      '348 GTS/GTB/Spider/TB/TS',
      '355 GTS/GTB/Spider',
      '360 Challenge Stradale',
      '360 Modena/Spider',
      '456',
      '458 Italia',
      '458 Speciale / Aperta',
      '488',
      '512M',
      '512TR',
      '575M',
      '599 GTB Fiorano',
      '599 GTO',
      '612 Scaglietti',
      '812 Superfast',
      'California',
      'California T',
      'Enzo',
      'F12 Berlinetta',
      'F12 TDF',
      'F430',
      'F8',
      'FF',
      'GTC4 Lusso',
      'LaFerrari',
      'Portofino',
      'Purosangue',
      'Roma',
      'SF90'
    ]
  },
  {
    make: 'Fiat',
    models: [
      '124 Spyder',
      '500',
      '500L',
      '500X',
      'Argo',
      'Brava',
      'Bravo',
      'Croma',
      'Cronos',
      'Doblo',
      'Ducato',
      'Fiorino',
      'Freemont',
      'Fullback',
      'Grande Punto',
      'Idea',
      'Linea',
      'Marea',
      'Mobi',
      'Multipla',
      'Ottimo',
      'Panda',
      'Punto',
      'Punto EVO',
      'Qubo',
      'Scudo',
      'Sedici',
      'Seicento',
      'Stilo',
      'Strada',
      'Talento',
      'Tipo/Egea',
      'Toro',
      'Viaggio'
    ]
  },
  {
    make: 'Ford',
    models: [
      'B-Max',
      'Bronco',
      'C-Max',
      'Cougar',
      'EcoSport',
      'Edge',
      'Everest / Endaevour',
      'Expedition',
      'Explorer',
      'F150',
      'F250',
      'F350',
      'F450',
      'F550',
      'Fiesta',
      'Focus',
      'Fusion',
      'Fusion (US)',
      'Galaxy',
      'GT',
      'Ka',
      'Kuga - Escape',
      'Maverick',
      'Mondeo',
      'Mustang',
      'Puma',
      'Ranger',
      'S-MAX',
      'Taurus',
      'Tourneo',
      'Tourneo Connect',
      'Tourneo Courier',
      'Tourneo Custom',
      'Transit',
      'Transit 350',
      'Transit Connect',
      'Transit Courier',
      'Transit Custom',
      'Troller T4'
    ]
  },
  {
    make: 'Geely',
    models: ['Boyue']
  },
  {
    make: 'Genesis',
    models: ['G70', 'G80', 'G90', 'GV80']
  },
  {
    make: 'GMC',
    models: [
      'Acadia',
      'Canyon',
      'Envoy',
      'Savana',
      'Sierra',
      'Terrain',
      'Yukon'
    ]
  },
  {
    make: 'GWM',
    models: ['Florid', '(H5) Hover 5', 'Jolion', 'POER', 'Steed 5', 'Wingle']
  },
  {
    make: 'Holden',
    models: ['Barina', 'Colorado', 'Commodore', 'Cruze', 'Rodeo', 'Spark']
  },
  {
    make: 'Honda',
    models: [
      'Accord',
      'Amaze',
      'Avancier',
      'Brio',
      'City',
      'Civic',
      'CR-V',
      'CR-Z',
      'Fit',
      'FR-V',
      'HR-V',
      'Insight',
      'Integra',
      'Jazz',
      'NSX',
      'Odyssey',
      'Pilot'
    ]
  },
  {
    make: 'Hummer',
    models: ['H2', 'H3']
  },
  {
    make: 'Hyundai',
    models: [
      'Accent / Verna',
      'Azera',
      'Coupé',
      'Elantra',
      'Genesis',
      'Getz',
      'Grandeur - Azera',
      'H-1',
      'H100',
      'H350',
      'H serie',
      'i10',
      'i20',
      'i30',
      'i40',
      'I800',
      'Iload',
      'Imax',
      'IONIQ',
      'ix 20',
      'Ix 25',
      'ix 35',
      'ix 45',
      'ix 55',
      'Kona',
      'Matrix',
      'Santa Fe',
      'Solaris',
      'Sonata',
      'Starex - H-1 - H200 - i800',
      'Trajet',
      'Tucson',
      'Veloster',
      'Verna',
      'XCent'
    ]
  },
  {
    make: 'Infiniti',
    models: [
      'EX',
      'FX',
      'G',
      'M',
      'Q30',
      'Q50',
      'Q60',
      'Q70',
      'QX30',
      'QX50',
      'QX56',
      'QX70',
      'QX80'
    ]
  },
  {
    make: 'Isuzu',
    models: ['D-Max / Vcross', 'MU-X', 'N-Series', 'Traga']
  },
  {
    make: 'Iveco',
    models: ['Daily', 'Eurocargo', 'Massif']
  },
  {
    make: 'JAC',
    models: ['X200']
  },
  {
    make: 'Jaguar',
    models: [
      'E-pace',
      'F-Pace',
      'F-Type',
      'I-Pace',
      'S-Type',
      'XE',
      'XF',
      'XFR',
      'XFR-S',
      'XJ',
      'XJR',
      'XK8',
      'XK coupe',
      'XKR',
      'XKR-S',
      'X-Type'
    ]
  },
  {
    make: 'Jeep',
    models: [
      'Cherokee',
      'Commander',
      'Compass',
      'Gladiator',
      'Grand Cherokee',
      'Liberty',
      'Patriot',
      'Renegade',
      'Wrangler'
    ]
  },
  {
    make: 'Kia',
    models: [
      'Bongo',
      'Carnival-Sedona',
      'Ceed',
      'Cerato (K3) - Forte',
      'K7',
      'Magentis',
      'Mohave',
      'Niro',
      'Optima (K5)',
      'Picanto',
      'Picanto - Morning',
      'ProCeed',
      'Rio',
      'Sorento',
      'Soul',
      'Sportage',
      'Stinger',
      'Travello',
      'Venga',
      'X-Ceed'
    ]
  },
  {
    make: 'Lada',
    models: ['Niva']
  },
  {
    make: 'Lamborghini',
    models: [
      'Aventador',
      'Gallardo',
      'Gallardo LP',
      'Huracan',
      'Murcielago',
      'Murcielago LP',
      'Reventon',
      'Sian FKP 37',
      'Urus'
    ]
  },
  {
    make: 'Lancia',
    models: [
      'Delta',
      'Kappa',
      'Lybra',
      'Musa',
      'Phedra',
      'Thema',
      'Thesis',
      'Voyager',
      'Ypsilon'
    ]
  },
  {
    make: 'Land Rover',
    models: [
      'Defender',
      'Discovery',
      'Discovery Sport',
      'Evoque',
      'Freelander',
      'Range Rover',
      'Range Rover Sport',
      'Velar'
    ]
  },
  {
    make: 'Lexus',
    models: ['CT', 'ES', 'GS', 'IS', 'LC', 'LS', 'LX', 'NX', 'RC', 'RX', 'UX']
  },
  {
    make: 'Lincoln',
    models: ['Aviator', 'Continental', 'MKZ', 'Nautilus']
  },
  {
    make: 'Lotus',
    models: ['2-Eleven', 'Elise', 'Europa', 'Evora', 'Exige']
  },
  {
    make: 'Mahindra',
    models: ['XUV500 / Scorpio', 'Xylo']
  },
  {
    make: 'MAN',
    models: ['TGE']
  },
  {
    make: 'Maserati',
    models: [
      '3200 GT',
      '4200 GT',
      'Coupe GT',
      'Ghibli',
      'Gransport',
      'Granturismo',
      'Grecale',
      'Levante',
      'MC20',
      'Quattroporte'
    ]
  },
  {
    make: 'Mazda',
    models: [
      'BT-50',
      'CX-3',
      'CX-30',
      'CX-5',
      'CX-60',
      'CX-7',
      'CX-9',
      'Mazda 2',
      'Mazda 3',
      'Mazda 5',
      'Mazda 6',
      'Mazda MPV',
      'MPS',
      'MX-30',
      'MX5',
      'RX8'
    ]
  },
  {
    make: 'McLaren',
    models: [
      '540C',
      '570S / Sprint / GT / GT4',
      '600 LT',
      '620R',
      '625C',
      '650S',
      '675LT',
      '720S',
      '765LT',
      'Artura',
      'Elva',
      'GT',
      'MP4-12C',
      'P1',
      'Senna',
      'Speedtail'
    ]
  },
  {
    make: 'MG',
    models: ['3 SW', 'Comet', 'EHS', 'Marvel R', 'MG4', 'MG5', 'ZR', 'ZS', 'ZT']
  },
  {
    make: 'Mini',
    models: [
      'Clubman',
      'Cooper',
      'Cooper S',
      'Countryman',
      'One',
      'Paceman',
      'Roadster / Coupe'
    ]
  },
  {
    make: 'Mitsubishi',
    models: [
      'ASX',
      'Carisma',
      'Colt',
      'Eclipse Cross',
      'Fuso',
      'Grandis',
      'L200',
      'Lancer',
      'Lancer EVO',
      'Nativa',
      'Outlander',
      'Pajero',
      'RVR X3',
      'Space Star'
    ]
  },
  {
    make: 'Nissan',
    models: [
      '350Z',
      '370Z',
      'Almera',
      'Atleon / NT 500',
      'Cabstar',
      'Cube',
      'GTR',
      'Interstar',
      'Juke',
      'Kubistar',
      'Micra',
      'Murano',
      'Navara',
      'Note',
      'NP 300',
      'NT400',
      'NV 200',
      'NV 250',
      'NV 300',
      'NV350',
      'NV 400',
      'Pathfinder',
      'Patrol',
      'Primastar',
      'Primera',
      'Pulsar',
      'Qashqai',
      'Rogue',
      'Terrano',
      'Tiida',
      'Titan',
      'Townstar',
      'Wingroad',
      'X-Trail'
    ]
  },
  {
    make: 'Opel',
    models: [
      'Adam',
      'Agila',
      'Antara',
      'Astra',
      'Cascada',
      'Combo',
      'Corsa',
      'Crossland X',
      'Frontera',
      'Grandland X',
      'GT',
      'Insignia',
      'Insignia Grand Sport',
      'Karl',
      'Meriva',
      'Mokka',
      'Movano',
      'Signum',
      'Speedster',
      'Tigra',
      'Vectra',
      'Vivaro',
      'Zafira',
      'Zafira Life',
      'Zafira Tourer'
    ]
  },
  {
    make: 'Pagani',
    models: ['Huayra', 'Zonda']
  },
  {
    make: 'Peugeot',
    models: [
      '1007',
      '106',
      '107',
      '108',
      '2008',
      '206',
      '207',
      '208',
      '3008',
      '301',
      '306',
      '307',
      '308',
      '4007',
      '4008',
      '406',
      '407',
      '408',
      '5008',
      '508',
      '508 Peugeot Sport Engineered',
      '607',
      '806',
      '807',
      'Bipper',
      'Boxer',
      'Expert / Traveller',
      'Partner',
      'RCZ',
      'Rifter'
    ]
  },
  {
    make: 'Polestar',
    models: ['1']
  },
  {
    make: 'Pontiac',
    models: ['G5', 'Solstice']
  },
  {
    make: 'Porsche',
    models: [
      '918 Spyder',
      '991',
      '992',
      '996',
      '997',
      'Boxster',
      'Carrera GT',
      'Cayenne',
      'Cayman',
      'Macan',
      'Panamera',
      'Taycan'
    ]
  },
  {
    make: 'Rolls-Royce',
    models: ['Cullinan', 'Ghost', 'Phantom', 'Wraith']
  },
  {
    make: 'Saab',
    models: ['9-3', '9-4x', '9-5']
  },
  {
    make: 'Skoda',
    models: [
      'Citigo',
      'Enyaq',
      'Fabia',
      'Kamiq',
      'Karoq',
      'Kodiaq',
      'Octavia',
      'Rapid',
      'Roomster',
      'Scala',
      'Superb',
      'Yeti'
    ]
  },
  {
    make: 'Smart',
    models: ['City', 'Crossblade', 'ForFour', 'ForTwo', 'Roadster']
  },
  {
    make: 'SsangYong',
    models: [
      'Actyon',
      'Korando',
      'Kyron',
      'Musso',
      'Rexton',
      'Rodius',
      'Tivoli'
    ]
  },
  {
    make: 'Subaru',
    models: [
      'BRZ',
      'Forester',
      'Impreza',
      'Legacy',
      'Levorg',
      'Outback',
      'Trezia',
      'Tribeca',
      'XV'
    ]
  },
  {
    make: 'Suzuki',
    models: [
      'Alto',
      'Baleno',
      'Celerio',
      'Grand Vitara',
      'Ignis',
      'Jimny',
      'S-Cross',
      'Splash',
      'Swace',
      'Swift',
      'SX-4',
      'Vitara',
      'Wagon-R'
    ]
  },
  {
    make: 'Tata',
    models: ['Safari/Xenon']
  },
  {
    make: 'Tesla',
    models: ['Model 3', 'Model Y']
  },
  {
    make: 'Volvo',
    models: [
      'C30',
      'C70',
      'S40',
      'S60',
      'S80',
      'S90',
      'V40',
      'V50',
      'V60',
      'V70',
      'V90',
      'XC 40',
      'XC 60',
      'XC 70',
      'XC 90'
    ]
  }
]
