import type { ReactNode } from 'react'
import Link from 'next/link'
import { guideHref } from '../../_lib/guide'
import { AC_URL } from '../../_lib/site'
import { breadcrumbJsonLd } from '../../_lib/site-metadata'
import Label from '../Label'

/** White page of the buying guides, with its breadcrumb. */
export default function GuideShell({
  steps = [],
  children
}: {
  /** After "Guide d'achat": the make, then the model. */
  steps?: { name: string; path: string }[]
  children: ReactNode
}) {
  const breadcrumb = [{ name: "Guide d'achat", path: '' }, ...steps]
  return (
    <div className='min-h-screen w-full bg-white pb-14 text-ink-950'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd(
            breadcrumb.map(({ name, path }) => ({
              name,
              url: AC_URL + guideHref(path)
            }))
          )
        }}
      />
      {/* Black strip under the fixed (translucent) header. */}
      <div className='h-14 bg-black lg:h-16' />
      <div className='mx-auto w-[92%] xl:max-w-6xl'>
        {steps.length > 0 && (
          <nav
            aria-label="Fil d'Ariane"
            className='flex flex-wrap items-center gap-x-1.5 pt-4 text-xs text-ink-500'
          >
            {breadcrumb.map(({ name, path }, index) =>
              index === breadcrumb.length - 1 ? (
                <span key={path}>
                  <Label>{name}</Label>
                </span>
              ) : (
                <span key={path} className='inline-flex gap-x-1.5'>
                  <Link href={guideHref(path)} className='hover:underline'>
                    <Label>{name}</Label>
                  </Link>
                  <span aria-hidden='true'>›</span>
                </span>
              )
            )}
          </nav>
        )}
        {children}
      </div>
    </div>
  )
}
