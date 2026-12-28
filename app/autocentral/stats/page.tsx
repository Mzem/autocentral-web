import type { Metadata } from 'next'
import LeadStatsView from '../../_components/autocentral/LeadStatsView'

export const metadata: Metadata = {
  title: 'Statistiques | Autocentral',
  robots: { index: false, follow: false }
}

export default function StatsPage() {
  return <LeadStatsView />
}
