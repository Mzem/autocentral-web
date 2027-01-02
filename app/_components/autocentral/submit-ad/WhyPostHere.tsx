import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { faCircleCheck, faRocket } from '@fortawesome/free-solid-svg-icons'

const REASONS = [
  { icon: faWhatsapp, text: 'Appels et WhatsApp directs' },
  { icon: faCircleCheck, text: '100% gratuit' }
]

/**
 * Top of the ad form: an ad posted here is listed before the other sites. The
 * negative margins cancel the padding of the modal, to fill its width.
 */
export default function WhyPostHere() {
  return (
    <div className='relative -mx-4 -mt-4 mb-5 overflow-hidden bg-gradient-to-br from-black via-brand-600 to-brand-500 p-4 text-white sm:-mx-6 sm:px-6'>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-brand-400/40 blur-3xl'
      />
      <div className='relative flex items-center justify-between gap-4'>
        <div>
          <p className='text-lg font-extrabold leading-tight tracking-tight sm:text-xl'>
            Votre annonce passe en premier
          </p>
          <p className='mt-1 text-xs leading-relaxed text-white/80 sm:text-sm'>
            Dans la recherche et sur la page de votre modèle, elle
            s&apos;affiche avant les annonces des autres sites.
          </p>
        </div>

        {/* A list of results, with theirs on top. */}
        <div aria-hidden='true' className='w-24 shrink-0 space-y-1 sm:w-32'>
          <div className='flex animate-fade-in-up items-center gap-1.5 rounded-md bg-white px-2 py-1.5 text-[0.65rem] font-extrabold text-brand-500 shadow-lg sm:text-xs'>
            <FontAwesomeIcon icon={faRocket} className='h-3 w-3' />
            La vôtre
          </div>
          {['mx-1.5 opacity-50', 'mx-3 opacity-25'].map((look) => (
            <div
              key={look}
              className={`flex items-center gap-1.5 rounded-md bg-white/40 px-2 py-1.5 ${look}`}
            >
              <span className='h-2 w-3 rounded-sm bg-white/80' />
              <span className='h-1 flex-1 rounded-full bg-white/80' />
            </div>
          ))}
        </div>
      </div>

      <ul className='relative mt-3 flex flex-wrap gap-1.5'>
        {REASONS.map(({ icon, text }) => (
          <li
            key={text}
            className='inline-flex list-none items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ring-white/15'
          >
            <FontAwesomeIcon icon={icon} className='h-3 w-3' />
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}
