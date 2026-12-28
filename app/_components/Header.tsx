import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import '../_lib/fontawesome'
import { TC_WHATSAPP_URL } from '../_lib/site'

/**
 * Header of tunisiancars.com.tn, a single-page site: the logo (not a link) and
 * the WhatsApp button. Autocentral has its own (`autocentral/AcHeader.tsx`).
 */
export default function Header() {
  return (
    <header className='fixed inset-x-0 top-0 z-40 bg-black/60 backdrop-blur-md'>
      <div className='mx-auto flex h-14 w-[94%] items-center justify-between lg:h-16 lg:w-[90%] xl:max-w-6xl'>
        <img
          src='/tunisiancars/logo_rect.png'
          alt='Tunisian Cars'
          className='h-10 w-auto brightness-0 invert lg:h-12'
        />
        <a
          href={TC_WHATSAPP_URL}
          target='_blank'
          rel='noopener noreferrer'
          className='flex items-center gap-1.5 rounded-lg bg-whatsapp px-3 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90'
        >
          <FontAwesomeIcon icon={faWhatsapp} className='h-4 w-4' />
          WhatsApp
        </a>
      </div>
    </header>
  )
}
