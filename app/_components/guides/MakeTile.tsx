import type { ReactNode } from 'react'
import Link from 'next/link'

/** Logo in its real colours, always on white, the same size for every make. */
export function LogoBox({
  logo,
  name,
  className = 'h-11 w-full'
}: {
  logo?: string
  name: string
  className?: string
}) {
  return (
    <span className={`flex items-center justify-center ${className}`}>
      {logo ? (
        <img
          src={logo}
          alt=''
          loading='lazy'
          className='h-full w-full object-contain'
        />
      ) : (
        <span className='text-xl font-black uppercase tracking-tight text-ink-400'>
          {name.slice(0, 2)}
        </span>
      )}
    </span>
  )
}

/** A make to pick: its logo, its name and a short line under it. */
export default function MakeTile({
  href,
  name,
  logo,
  children
}: {
  href: string
  name: string
  logo?: string
  children?: ReactNode
}) {
  return (
    <Link
      href={href}
      // Dozens of tiles per page: loading them all ahead is wasteful.
      prefetch={false}
      className='flex h-full flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3.5 text-center text-ink-950 ring-1 ring-ink-200 transition hover:-translate-y-0.5 hover:shadow-card-light hover:ring-brand-500'
    >
      <LogoBox logo={logo} name={name} className='h-11 w-[72%]' />
      <span className='text-xs font-bold leading-tight lg:text-sm'>{name}</span>
      {children}
    </Link>
  )
}
