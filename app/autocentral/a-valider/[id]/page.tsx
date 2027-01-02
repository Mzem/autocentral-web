import type { Metadata } from 'next'
import AdReview from '../../../_components/autocentral/AdReview'

export const metadata: Metadata = {
  title: 'Annonce à valider | Autocentral',
  robots: { index: false, follow: false }
}

export default function AdReviewPage({ params }: { params: { id: string } }) {
  return <AdReview id={params.id} />
}
