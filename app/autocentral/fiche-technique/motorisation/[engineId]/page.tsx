import { permanentRedirect } from 'next/navigation'
import { getCarModel } from '../../../../../api/services/car-model.service'
import { guideHref } from '../../../../_lib/guide'

/** Old page of one engine: everything is now on the page of its model. */
export default async function OldEnginePage({
  params
}: {
  params: { engineId: string }
}) {
  const engine = await getCarModel(params.engineId)
  permanentRedirect(guideHref(engine?.guidePath ?? ''))
}
