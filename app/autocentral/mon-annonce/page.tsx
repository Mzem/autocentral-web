import type { Metadata } from 'next'
import MyAd from '../../_components/autocentral/MyAd'

export const metadata: Metadata = {
  title: 'Mon annonce | Autocentral',
  robots: { index: false, follow: false }
}

export default function MyAdPage() {
  return <MyAd />
}
