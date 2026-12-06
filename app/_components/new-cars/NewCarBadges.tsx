import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBan, faClockRotateLeft } from '@fortawesome/free-solid-svg-icons'

/** Red "Discontinuée": no longer sold new. `tone` = background it sits on. */
export function DiscontinuedBadge({
  tone = 'dark',
  label = 'Discontinuée'
}: {
  tone?: 'dark' | 'light'
  label?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide ${
        tone === 'dark'
          ? 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30'
          : 'bg-red-50 text-red-700 ring-1 ring-red-200'
      }`}
    >
      <FontAwesomeIcon icon={faBan} className='h-2.5 w-2.5' />
      {label}
    </span>
  )
}

/** "Historique disponible": older versions / dated prices to browse. */
export function HistoryBadge({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide ${
        tone === 'dark'
          ? 'bg-white/10 text-white/80 ring-1 ring-white/20'
          : 'bg-ink-50 text-ink-700 ring-1 ring-ink-200'
      }`}
    >
      <FontAwesomeIcon icon={faClockRotateLeft} className='h-2.5 w-2.5' />
      Historique disponible
    </span>
  )
}
