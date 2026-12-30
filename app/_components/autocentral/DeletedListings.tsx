'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CarPostListItem } from '../../../api/services/car-posts.service'
import CarPostCard from '../car-posts/CarPostCard'
import ReactivateButton from './ReactivateButton'

/**
 * Admin: the ads of a seller that are no longer online, those deleted by the
 * admin first, then those gone from the seller's Page. Each can be put back online.
 */
export default function DeletedListings({
  merchantId,
  authKey
}: {
  merchantId: string
  authKey: string
}) {
  const router = useRouter()
  const [posts, setPosts] = useState<CarPostListItem[] | 'loading' | 'error'>(
    'loading'
  )

  useEffect(() => {
    let cancelled = false
    fetch('/api/admin/cars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authKey,
        merchantIds: [merchantId],
        onlyDeleted: true
      })
    })
      .then((res) => res.json())
      .then((list) => {
        if (!cancelled) setPosts(Array.isArray(list) ? list : 'error')
      })
      .catch(() => {
        if (!cancelled) setPosts('error')
      })
    return () => {
      cancelled = true
    }
  }, [merchantId, authKey])

  if (!Array.isArray(posts) || posts.length === 0) {
    return (
      <p className='py-24 text-center text-white/70'>
        {posts === 'loading'
          ? 'Chargement des annonces supprimées…'
          : posts === 'error'
          ? 'Impossible de charger les annonces supprimées.'
          : 'Aucune annonce supprimée.'}
      </p>
    )
  }

  const count = posts.filter((post) => post.offline === 'deleted').length
  return (
    <>
      <p className='mt-4 text-sm text-white/70'>
        {count} supprimée{count > 1 ? 's' : ''} par l&apos;admin,{' '}
        {posts.length - count} retirée{posts.length - count > 1 ? 's' : ''} par
        le vendeur
      </p>
      <ul className='mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 [&>li>*]:rounded-2xl'>
        {posts.map((post) => (
          <CarPostCard
            key={post.id}
            post={post}
            action={
              <ReactivateButton
                postId={post.id}
                authKey={authKey}
                onDone={() => {
                  setPosts((list) =>
                    Array.isArray(list)
                      ? list.filter((p) => p.id !== post.id)
                      : list
                  )
                  // The stock, behind the button, gets it back.
                  router.refresh()
                }}
              />
            }
          />
        ))}
      </ul>
    </>
  )
}
