import { fromNameToId } from '../../helpers'
import { makesWithLogos } from '../../types'

/** Filled shapes: as a white silhouette, they are only a blob. */
const ON_WHITE = ['abarth', 'alpina', 'bmw', 'lancia']

/** White logo of a make, or its name when we don't have the logo. */
export default function MakeLogo({
  make,
  className = 'h-6'
}: {
  make: string
  className?: string
}) {
  const id = fromNameToId(make)
  if (!makesWithLogos.includes(id))
    return <span className='text-xs font-bold uppercase'>{make}</span>
  return (
    <img
      src={`/car-makes/${id}.svg`}
      alt={make}
      className={`w-auto object-contain ${className} ${
        ON_WHITE.includes(id)
          ? 'rounded-full bg-white p-px'
          : 'brightness-0 invert'
      }`}
    />
  )
}
