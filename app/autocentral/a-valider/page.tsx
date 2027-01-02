import type { Metadata } from 'next'
import PendingAds from '../../_components/autocentral/PendingAds'

export const metadata: Metadata = {
  title: 'Annonces à valider | Autocentral',
  robots: { index: false, follow: false }
}

export default function PendingAdsPage() {
  return <PendingAds />
}
