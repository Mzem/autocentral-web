import type { Metadata } from 'next'
import Footer from '../_components/Footer'
import Header from '../_components/Header'
import { TC_URL } from '../_lib/site'
import { faviconMetadata } from '../_lib/site-metadata'

/**
 * Layout of tunisiancars.com.tn, the one-page site of the workshop: metadata,
 * icons, header and footer. Cars for sale belong to Autocentral, which has its
 * own layout (`app/autocentral/layout.tsx`); neither site links to the other.
 */
export const metadata: Metadata = {
  // Needed so the (relative) share image resolves to an absolute, public URL -
  // otherwise Next resolves it against localhost and the preview stays blank.
  metadataBase: new URL(TC_URL),
  title: 'Tunisian Cars | Atelier automobile à Sousse',
  description:
    'Tunisian Cars : atelier automobile de A à Z (restauration, mécanique, nettoyage profond, protection céramique) à Sousse, Tunisie.',
  applicationName: 'Tunisian Cars',
  keywords: [
    'tunisian cars',
    'atelier automobile',
    'detailing',
    'protection céramique',
    'restauration voiture',
    'sousse',
    'tunisie'
  ],
  openGraph: {
    type: 'website',
    url: TC_URL,
    title: 'Tunisian Cars | Atelier automobile à Sousse',
    description:
      'Atelier automobile de A à Z à Sousse : restauration, mécanique, detailing et protection céramique.',
    siteName: 'Tunisian Cars',
    images: [
      {
        url: '/tunisiancars/logo_share.png',
        width: 1200,
        height: 630,
        alt: 'Tunisian Cars'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tunisian Cars | Atelier automobile à Sousse',
    description:
      'Atelier automobile de A à Z à Sousse : restauration, mécanique, detailing et protection céramique.',
    images: ['/tunisiancars/logo_share.png']
  },
  // PWA - "Ajouter à l'écran d'accueil"
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Tunisian Cars',
    statusBarStyle: 'black-translucent'
  },
  // Favicons - jeu généré dans /public/favicon (cf. favicon/code.txt)
  ...faviconMetadata('/favicon')
}

export default function TunisianCarsLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <Header />
      <main className='flex-grow'>{children}</main>
      <Footer />
    </>
  )
}
