import { MY_AD_PATH } from '../../_lib/ownerAd'

const GTM_ID = 'GTM-WCL5QGNS'
const GA_ID = 'G-NP3EXHPXDR'

/**
 * Audience measurement of autocentral.tn: Google Tag Manager (Clarity…) and
 * Google Analytics. Only in the Autocentral layout: Tunisian Cars is not
 * measured, so its visits never mix with these figures.
 *
 * Their scripts (340 KB) are loaded once the page is displayed, or at the first
 * tap or key press if it comes before: they used to slow the photos down. The
 * queues exist from the start, so what happens in between is still counted.
 *
 * Analytics has its own queue (`gaLayer`): in the `dataLayer` of Tag Manager,
 * its `config` command made Tag Manager download gtag.js a second time.
 *
 * Never on the page of a personal link: its address is the key of the ad.
 */
export default function AnalyticsTags() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
window.gaLayer = window.gaLayer || [];
function gtag(){gaLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');
(function(w,d){
  var started = false;
  function load(src){
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/' + src;
    d.head.appendChild(s);
  }
  function start(){
    if (started || w.location.pathname === '${MY_AD_PATH}') return;
    started = true;
    w.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
    load('gtm.js?id=${GTM_ID}');
    load('gtag/js?id=${GA_ID}&l=gaLayer');
  }
  function startWhenIdle(){
    if (w.requestIdleCallback) w.requestIdleCallback(start, {timeout: 2000});
    else setTimeout(start, 500);
  }
  if (d.readyState === 'complete') startWhenIdle();
  else w.addEventListener('load', startWhenIdle);
  ['pointerdown', 'keydown'].forEach(function(type){
    w.addEventListener(type, start, {once: true, passive: true});
  });
})(window, document);`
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
    </>
  )
}
