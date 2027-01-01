import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBan } from '@fortawesome/free-solid-svg-icons'

/** Red "Arrêtée": no longer sold new. `tone` = background it sits on. */
export function DiscontinuedBadge({
  tone = 'dark',
  label = 'Arrêtée'
}: {
  tone?: 'dark' | 'light'
  label?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide ${
        tone === 'dark'
          ? 'bg-[#ef4444]/15 text-[#f87171] ring-1 ring-[#ef4444]/30'
          : 'bg-[#fef2f2] text-[#b91c1c] ring-1 ring-[#fecaca]'
      }`}
    >
      <FontAwesomeIcon icon={faBan} className='h-2.5 w-2.5' />
      {label}
    </span>
  )
}
