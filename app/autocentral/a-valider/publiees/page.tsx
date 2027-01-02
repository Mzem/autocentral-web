import type { Metadata } from 'next'
import PublishedAds from '../../../_components/autocentral/PublishedAds'

export const metadata: Metadata = {
  title: 'Annonces publiées | Autocentral',
  robots: { index: false, follow: false }
}

export default function PublishedAdsPage() {
  return <PublishedAds />
}
