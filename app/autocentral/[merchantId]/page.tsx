import type { Metadata } from 'next'
import MerchantView, { merchantMetadata } from '../../_views/Merchant'

// Seller page on autocentral.tn (e.g. autocentral.tn/kamel-auto).
export async function generateMetadata({
  params
}: {
  params: { merchantId?: string }
}): Promise<Metadata> {
  return merchantMetadata(params.merchantId)
}

export default function MerchantPage(props: {
  searchParams: Record<string, string | string[] | undefined>
  params: { merchantId: string }
}) {
  return (
    <div className='min-h-screen w-full bg-black'>
      <MerchantView {...props} />
    </div>
  )
}
