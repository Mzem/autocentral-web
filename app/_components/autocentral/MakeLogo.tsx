import { fromNameToId } from '../../helpers'
import { makesWithLogos } from '../../types'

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
      // The BMW roundel is an unreadable blob once turned into a silhouette.
      className={`w-auto object-contain ${className} ${
        id === 'bmw' ? 'rounded-full bg-white p-px' : 'brightness-0 invert'
      }`}
    />
  )
}
