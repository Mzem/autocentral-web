import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebook } from '@fortawesome/free-brands-svg-icons'

/** "Connecter ma page", in Facebook's blue (home and sellers list). */
export default function ConnectPageLink({
  className = 'px-2.5 py-3 text-[0.8rem] xs:px-2 xs:text-xs md:px-4 md:text-sm'
}: {
  className?: string
}) {
  return (
    <Link
      href='/connecter-ma-page'
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#1877F2] font-semibold text-white transition-colors hover:bg-[#0f66d0] ${className}`}
    >
      <FontAwesomeIcon icon={faFacebook} className='h-4 w-4' />
      Connecter ma page
    </Link>
  )
}
