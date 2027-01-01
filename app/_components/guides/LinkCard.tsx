import type { ReactNode } from 'react'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { faChevronRight } from '@fortawesome/free-solid-svg-icons'
import { sharpImage } from '../../../api/services/new-cars.service'

/** Link from one side of the site to another: used cars, new ones, guide. */
export default function LinkCard({
  href,
  icon,
  image,
  title,
  children
}: {
  href: string
  icon: IconDefinition
  /** Picture of the catalogue, in place of the icon. */
  image?: string
  title: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      className='group flex items-center gap-3 rounded-2xl bg-ink-50 p-3 pr-4 text-ink-950 ring-1 ring-ink-100 transition-colors hover:bg-ink-100 hover:ring-ink-200'
    >
      <span className='flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1'>
        {image ? (
          <img
            src={sharpImage(image)}
            alt=''
            loading='lazy'
            className='h-full w-full object-contain'
          />
        ) : (
          <FontAwesomeIcon icon={icon} className='h-5 w-5 text-brand-500' />
        )}
      </span>
      <span className='min-w-0 flex-1'>
        <span className='block text-sm font-bold leading-snug'>{title}</span>
        <span className='block text-xs leading-snug text-ink-600'>
          {children}
        </span>
      </span>
      <FontAwesomeIcon
        icon={faChevronRight}
        className='h-3.5 w-3.5 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5'
      />
    </Link>
  )
}
