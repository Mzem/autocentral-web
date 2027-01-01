import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faCircleCheck,
  faCircleXmark,
  faThumbsUp,
  faTriangleExclamation
} from '@fortawesome/free-solid-svg-icons'
import type { ReliabilityVerdict } from '../../../api/services/car-guides.service'
import { VERDICT_LABELS } from '../../_lib/guide'
import Label from '../Label'

const LOOKS: Record<
  ReliabilityVerdict,
  { icon: IconDefinition; tone: string }
> = {
  fiable: { icon: faCircleCheck, tone: 'bg-[#e7f6ec] text-[#146c34]' },
  correct: { icon: faThumbsUp, tone: 'bg-[#eaf3e0] text-[#47661a]' },
  surveiller: {
    icon: faTriangleExclamation,
    tone: 'bg-[#fff3dc] text-[#8a5200]'
  },
  eviter: { icon: faCircleXmark, tone: 'bg-[#fde8e8] text-[#a51616]' }
}

/** "Fiable", "Attention"… with its colour and its icon. */
export default function VerdictBadge({
  verdict
}: {
  verdict: ReliabilityVerdict
}) {
  const { icon, tone } = LOOKS[verdict]
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}
    >
      <FontAwesomeIcon icon={icon} className='h-3.5 w-3.5' />
      <Label>{VERDICT_LABELS[verdict]}</Label>
    </span>
  )
}
