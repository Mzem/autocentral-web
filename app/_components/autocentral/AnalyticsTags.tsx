const GTM_ID = 'GTM-WCL5QGNS'
const GA_ID = 'G-NP3EXHPXDR'

/**
 * Audience measurement of autocentral.tn: Google Tag Manager (Clarity…) and
 * Google Analytics. Only in the Autocentral layout: Tunisian Cars is not
 * measured, so its visits never mix with these figures.
 *
 * Analytics has its own queue (`gaLayer`): in the `dataLayer` of Tag Manager,
 * its `config` command made Tag Manager download gtag.js a second time.
 */
export default function AnalyticsTags() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`
        }}
      />
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
          height='0'
          width='0'
          style={{ display: 'none', visibility: 'hidden' }}
        />
      </noscript>
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}&l=gaLayer`}
      ></script>
      <script
        dangerouslySetInnerHTML={{
          __html: `
              window.gaLayer = window.gaLayer || [];
              function gtag(){gaLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `
        }}
      />
    </>
  )
}
