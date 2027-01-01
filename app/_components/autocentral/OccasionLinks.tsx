import Link from 'next/link'
import type { OccasionLink } from '../../../api/services/occasion.service'
import { occasionHref } from '../../_lib/occasion'
import { dotNumber } from '../../helpers'
import Label from '../Label'

/** Titled list of links to "used cars" pages; nothing when it is empty. */
export default function OccasionLinks({
  title,
  links,
  label,
  showCount = true
}: {
  title: string
  links: OccasionLink[]
  label: (link: OccasionLink) => string
  showCount?: boolean
}) {
  if (links.length === 0) return null
  return (
    <section className='mt-10 lg:mt-12'>
      <h2 className='text-lg font-extrabold tracking-tight lg:text-xl'>
        {title}
      </h2>
      <ul className='mt-4 flex flex-wrap gap-2'>
        {links.map((link) => (
          <li key={link.path} className='list-none'>
            <Link
              href={occasionHref(link.path)}
              // Dozens of links per page: loading them all ahead is wasteful.
              prefetch={false}
              className='inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-3.5 py-2 text-sm font-semibold text-ink-950 transition-colors hover:bg-ink-200'
            >
              <Label>{label(link)}</Label>
              {showCount && (
                <span className='text-xs font-medium text-ink-500'>
                  {dotNumber(link.count)}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
