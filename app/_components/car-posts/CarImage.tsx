'use client'

import React, { useEffect, useRef, useState } from 'react'
import type { OfflineReason } from '../../../api/services/car-posts.service'
import { photoSrcSet } from '../../_lib/photo'

/** Width of a card photo: one per row on phones, then two, then three. */
const CARD_SIZES =
  '(min-width: 1280px) 376px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw'

/**
 * Car listing image that degrades gracefully: if the URL is missing or fails to
 * load (e.g. an external tayara/automobile image the source has since removed),
 * it swaps to an explicit "photo indisponible" placeholder instead of a broken
 * image icon, so the listing still shows.
 *
 * `priority`: the main photo of the page (first card, listing photo). It is
 * requested right away, before the others, instead of waiting for the layout.
 *
 * The photos of our bucket are shown in a light version of the right size
 * (`sizes`: the width they take on screen), else in their original version.
 */
export default function CarImage({
  src,
  alt,
  className,
  priority = false,
  sizes = CARD_SIZES,
  onLoad,
  onError
}: {
  src?: string
  alt?: string
  className?: string
  priority?: boolean
  sizes?: string
  onLoad?: () => void
  onError?: () => void
}) {
  const [failed, setFailed] = useState(false)
  const [lightFailed, setLightFailed] = useState(false)
  const srcSet = lightFailed ? undefined : photoSrcSet(src)
  const imgRef = useRef<HTMLImageElement>(null)

  // A photo that failed before React took over the page fired its error event
  // with nobody listening.
  useEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth === 0) handleError()
  }, [])

  // The light version first, then the original, then the placeholder.
  function handleError() {
    if (srcSet) setLightFailed(true)
    else {
      setFailed(true)
      onError?.()
    }
  }

  if (!src || failed) {
    return (
      <div
        role='img'
        aria-label='Photo indisponible'
        className={`flex flex-col items-center justify-center gap-1 bg-surface-raised text-ink-400 ${
          className ?? ''
        }`}
      >
        <svg
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.5'
          className='h-8 w-8'
          aria-hidden='true'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M3 5h13l2 3h3v11H3zM3 5l18 14'
          />
          <circle cx='11' cy='13' r='3' />
        </svg>
        <span className='text-[0.6rem] font-medium uppercase tracking-wide'>
          Photo indisponible
        </span>
      </div>
    )
  }

  return (
    <img
      ref={imgRef}
      // Before `src`: some browsers would load the original as well.
      sizes={srcSet && sizes}
      srcSet={srcSet}
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      onLoad={onLoad}
      onError={handleError}
      className={className}
    />
  )
}

/** Slim "Vendu" badge shown on sold (expired) listings. */
export function SoldBadge({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-red/60 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-white shadow backdrop-blur-sm ${
        className ?? ''
      }`}
    >
      Vendu
    </span>
  )
}

/** Why an ad is not online, for the admin. */
export const OFFLINE_LABELS: Record<OfflineReason, string> = {
  deleted: 'Supprimée',
  removed: 'Retirée par le vendeur',
  hidden: 'Masquée'
}

/** Badge of an ad no longer online: greyed card of the estimates, or, with the
 *  reason, of the deleted ads shown to the admin. */
export function RemovedBadge({
  className,
  reason
}: {
  className?: string
  reason?: OfflineReason
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-black/60 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-white shadow backdrop-blur-sm ${
        className ?? ''
      }`}
    >
      {reason ? OFFLINE_LABELS[reason] : 'Plus en ligne'}
    </span>
  )
}

/** Slim "Disponible" badge (very translucent black) for available listings. */
export function AvailableBadge({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-black/30 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-white shadow backdrop-blur-sm ${
        className ?? ''
      }`}
    >
      Disponible
    </span>
  )
}
