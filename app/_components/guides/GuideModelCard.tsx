import Link from 'next/link'
import type { GuideModelItem } from '../../../api/services/car-guides.service'
import { sharpImage } from '../../../api/services/new-cars.service'
import { guideHref } from '../../_lib/guide'
import { price } from '../../_lib/occasion'
import { dotNumber } from '../../helpers'
import Label from '../Label'

/** A model of a make: its picture, what it costs used and new. */
export default function GuideModelCard({
  makeId,
  model
}: {
  makeId: string
  model: GuideModelItem
}) {
  return (
    <Link
      href={guideHref(`${makeId}/${model.slug}`)}
      prefetch={false}
      className='group flex h-full flex-col overflow-hidden rounded-2xl bg-white text-ink-950 ring-1 ring-ink-200 transition hover:-translate-y-0.5 hover:shadow-card-light hover:ring-brand-500'
    >
      <span className='flex aspect-[16/10] items-center justify-center bg-ink-50 p-3'>
        {model.image ? (
          <img
            src={sharpImage(model.image)}
            alt=''
            loading='lazy'
            className='h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105'
          />
        ) : (
          <span className='text-xs text-ink-400'>Pas de photo</span>
        )}
      </span>
      <span className='flex flex-1 flex-col gap-1.5 p-3'>
        <span className='font-bold leading-tight'>{model.name}</span>
        {model.usedPrice && (
          <span className='flex flex-wrap justify-between gap-x-2 text-xs text-ink-600'>
            <Label>Occasion</Label>
            <b className='text-ink-950'>{price(model.usedPrice)}</b>
          </span>
        )}
        {model.isOnSale && (
          <span className='flex flex-wrap justify-between gap-x-2 text-xs text-ink-600'>
            <Label>Neuf</Label>
            {model.newPrice && (
              <b className='text-ink-950'>dès {dotNumber(model.newPrice)} DT</b>
            )}
          </span>
        )}
        {model.nbPosts > 0 && (
          <span className='mt-auto text-[0.7rem] text-ink-500'>
            {dotNumber(model.nbPosts)} annonce{model.nbPosts > 1 ? 's' : ''}
          </span>
        )}
      </span>
    </Link>
  )
}
