import { Manrope, Sora } from 'next/font/google'
import './_styles/globals.css'

// Body / UI - clean geometric sans (premium, highly legible).
const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap'
})

// Display headings - modern geometric sans (premium, automotive-tech feel).
const display = Sora({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap'
})

/**
 * Root layout shared by BOTH sites served by this app (see `_lib/site.ts`):
 * only what is truly common lives here - fonts, global CSS, ads tag.
 *
 * Everything site-specific (title, favicons, manifest, header, footer…) is in
 * the site layouts: `(tc)/layout.tsx` for tunisiancars.com.tn and
 * `autocentral/layout.tsx` for autocentral.tn.
 */
export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='fr' className={`${sans.variable} ${display.variable}`}>
      <head>
        <meta name='theme-color' content='#000000' />

        {/* Refuse forced/auto dark modes (Android Chrome "Auto Dark Theme",
            Dark Reader…) that re-invert our own design and make it ugly. */}
        <meta name='color-scheme' content='only light' />
        <meta name='supported-color-schemes' content='light' />
        <meta name='darkreader-lock' />

        <meta name='google-adsense-account' content='ca-pub-6991672787454088' />
        <script
          async
          src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6991672787454088'
          crossOrigin='anonymous'
        ></script>
      </head>

      <body className='flex flex-col min-h-screen bg-black text-white'>
        {children}
      </body>
    </html>
  )
}
