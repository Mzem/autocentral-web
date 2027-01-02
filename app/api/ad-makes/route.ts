import { getCarMakes } from '../../../api/services/car-makes.service'

export const dynamic = 'force-dynamic'

/** Makes of the ad form, loaded when it opens. */
export async function GET() {
  const makes = await getCarMakes().catch(() => [])
  return Response.json(makes.map(({ id, name }) => ({ id, name })))
}
