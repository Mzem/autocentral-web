'use client'

import { usePathname } from 'next/navigation'
import NotFoundPage from '../../../not-found'
import AdminOfflineDetail from '../../../_components/autocentral/AdminOfflineDetail'

// Still a 404 for visitors and search engines.
export default function AnnonceNotFound() {
  const postId = usePathname().split('/').filter(Boolean).pop() ?? ''
  return (
    <AdminOfflineDetail postId={decodeURIComponent(postId)}>
      <NotFoundPage />
    </AdminOfflineDetail>
  )
}
