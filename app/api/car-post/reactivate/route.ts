import { NextRequest } from 'next/server'
import { reactivateCarPost } from '../../../../api/services/car-posts.service'
import { apiErrorResponse } from '../../_apiError'
import { revalidateSellers } from '../../_revalidate'

export async function POST(req: NextRequest) {
  const { postId, authKey } = await req.json()
  try {
    await reactivateCarPost(postId, authKey)
    revalidateSellers()
    return Response.json({ message: 'ok' }, { status: 200 })
  } catch (e) {
    return apiErrorResponse(e)
  }
}
