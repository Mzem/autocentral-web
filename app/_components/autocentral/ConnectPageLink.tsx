import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebook } from '@fortawesome/free-brands-svg-icons'

/** "Connecter ma Page", in Facebook's blue (home and sellers list). */
export default function ConnectPageLink({
  className = 'px-5 py-3.5 sm:px-7'
}: {
  className?: string
}) {
  return (
    <Link
      href='/connecter-ma-page'
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#1877F2] text-sm font-semibold text-white transition-colors hover:bg-[#0f66d0] ${className}`}
    >
      <FontAwesomeIcon icon={faFacebook} className='h-5 w-5' />
      Connecter ma Page
    </Link>
  )
}
