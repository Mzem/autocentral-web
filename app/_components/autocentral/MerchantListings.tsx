'use client'

import { useEffect, useRef, useState } from 'react'
import type {
  CarPostListItem,
  GetCarPostsFilters
} from '../../../api/services/car-posts.service'
import { useMerchantKey } from '../../_lib/useMerchantKey'
import CarPostsFeed from '../car-posts/CarPosts'

/**
 * Listings of a seller's page. A logged-in admin who manages this seller also
 * gets the HIDDEN ones (validated and scoped by the API), so that they can be
 * brought back. During a search, everyone sees the search results.
 */
export default function MerchantListings({
  merchantId,
  initialPosts,
  initialFilters,
  isSearch
}: {
  merchantId: string
  initialPosts: CarPostListItem[]
  initialFilters: GetCarPostsFilters
  isSearch: boolean
}) {
  const { key, ready } = useMerchantKey()
  const [list, setList] = useState({ posts: initialPosts, complete: false })
  // The feed keeps its own copy of the posts: a new list means a new feed.
  const version = useRef(0)
  const show = (posts: CarPostListItem[], complete: boolean) => {
    version.current++
    setList({ posts, complete })
  }
  const shown = useRef(initialPosts)

  // `initialPosts` changes after each admin action (router.refresh()).
  useEffect(() => {
    if (!ready) return
    if (!key || isSearch) {
      if (shown.current !== initialPosts) {
        shown.current = initialPosts
        show(initialPosts, false)
      }
      return
    }
    let cancelled = false
    fetch('/api/admin/cars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authKey: key, merchantIds: [merchantId] })
    })
      .then((r) => r.json())
      .catch(() => [])
      .then((posts: CarPostListItem[]) => {
        if (cancelled) return
        const isAdminList = Array.isArray(posts) && posts.length > 0
        shown.current = isAdminList ? posts : initialPosts
        show(shown.current, isAdminList)
      })
    return () => {
      cancelled = true
    }
  }, [ready, key, isSearch, merchantId, initialPosts])

  return (
    <CarPostsFeed
      key={version.current}
      initialPosts={list.posts}
      initialFilters={initialFilters}
      isComplete={list.complete}
    />
  )
}
