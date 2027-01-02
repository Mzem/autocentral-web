'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import '../../_lib/fontawesome'
import { acNavLinks } from '../../_lib/nav'
import { visiblePath } from '../../_lib/site'
import Label from '../Label'
import NotificationBell from './NotificationBell'
import AddAdButton from './submit-ad/AddAdButton'

/**
 * Header of autocentral.tn: the logo and its entries (search engine, price
 * estimate, auctions), then the button to add an ad or, for the site admin, the
 * bell. No location / contact buttons - those belong to the Tunisian Cars site.
 */
export default function AcHeader({
  hasAuctions
}: {
  /** "Enchères" is listed only while some auction is open. */
  hasAuctions: boolean
}) {
  const [isScrolled, setIsScrolled] = useState(false)
  // Undefined: a seller is logged in, maybe the admin.
  const [hasBell, setHasBell] = useState<boolean | undefined>(false)
  // Prerendered pages see the internal "/autocentral/…" path, the browser the
  // clean one: normalise so the active state hydrates identically.
  const path = visiblePath(usePathname())

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href: string) =>
    path === href || path.startsWith(href + '/')

  return (
    <div
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? 'bg-black/80 backdrop-blur-xl'
          : 'bg-black/45 backdrop-blur-md'
      }`}
    >
      <header className='mx-auto flex h-14 w-[94%] items-center justify-between gap-2 lg:h-16 lg:w-[90%] xl:max-w-6xl'>
        {/* The logo takes the room the menu leaves, its usual size at most. */}
        <Link href='/' aria-label='Accueil Autocentral' className='min-w-0'>
          <img
            src='/autocentral/logo_wordmark.svg'
            alt='Autocentral'
            className={`h-[22px] w-auto max-w-full object-contain object-left transition-opacity hover:opacity-80 sm:h-6 lg:h-7 ${
              hasAuctions ? '[@media(max-width:349px)]:hidden' : ''
            }`}
          />
          {/* Smallest phones: no room for the name next to four entries. */}
          {hasAuctions && (
            <img
              src='/autocentral/favicon.svg'
              alt='Autocentral'
              className='hidden h-5 w-auto max-w-none [@media(max-width:349px)]:block'
            />
          )}
        </Link>

        <nav
          aria-label='Navigation principale'
          className='flex shrink-0 items-center gap-0.5 sm:gap-1 md:gap-1.5'
        >
          {acNavLinks(hasAuctions).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-label={link.label}
              aria-current={isActive(link.href) ? 'page' : undefined}
              // Phones: icon above a short label. From tablets up: icon + full label inline.
              className={`flex flex-col items-center gap-1 whitespace-nowrap rounded-lg px-1 py-1.5 text-[0.62rem] font-semibold leading-none tracking-wide transition-colors sm:px-2.5 md:flex-row md:gap-1.5 md:px-3 md:py-2 md:text-sm md:leading-normal ${
                isActive(link.href)
                  ? 'bg-white/10 text-white'
                  : 'text-white/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <FontAwesomeIcon icon={link.icon} className='h-3.5 w-3.5' />
              <span className='md:hidden'>
                <Label>{link.short ?? link.label}</Label>
              </span>
              <span className='hidden md:inline'>
                <Label>{link.label}</Label>
              </span>
            </Link>
          ))}
          {!hasBell && (
            <AddAdButton
              className={`flex animate-call flex-col items-center gap-1 whitespace-nowrap rounded-lg bg-brand-500 px-2 py-1.5 text-[0.62rem] font-bold leading-none tracking-wide text-white transition-colors hover:bg-brand-600 motion-reduce:animate-none sm:px-2.5 md:ml-1.5 md:flex-row md:gap-1.5 md:px-3.5 md:py-2 md:text-sm md:leading-normal ${
                hasBell === undefined ? 'invisible' : ''
              }`}
            >
              <span className='xl:hidden'>Ajouter</span>
              <span className='hidden xl:inline'>Ajouter une annonce</span>
            </AddAdButton>
          )}
          <NotificationBell onShown={setHasBell} />
        </nav>
      </header>
    </div>
  )
}
