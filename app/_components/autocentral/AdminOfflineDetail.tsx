'use client'

import { useMerchantKey } from '../../_lib/useMerchantKey'
import CarPostDetail from '../tunisiancars/CarPostDetail'

/**
 * On the "introuvable" page of a listing: a logged-in admin sees the listing
 * anyway when it was deleted or hidden (opened from the statistics).
 */
export default function AdminOfflineDetail({
  postId,
  children
}: {
  postId: string
  children: React.ReactNode
}) {
  const { key } = useMerchantKey()
  if (!key) return <>{children}</>
  return (
    <div className='mt-14 min-h-screen bg-white text-ink-950 lg:mt-16'>
      <CarPostDetail postId={postId} />
    </div>
  )
}
