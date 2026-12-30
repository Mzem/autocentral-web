import type { Metadata } from 'next'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import {
  faArrowRight,
  faCircleCheck,
  faTriangleExclamation
} from '@fortawesome/free-solid-svg-icons'
import FacebookLoginAccess from '../../_components/autocentral/FacebookLoginAccess'
import { PARTNERS_PHONE } from '../../_lib/site'
import { acPageMetadata } from '../../_lib/site-metadata'

export const metadata: Metadata = acPageMetadata({
  title: 'Connecter ma Page Facebook | Autocentral',
  description:
    'Showrooms et vendeurs de voitures : connectez votre Page Facebook, vos annonces sont publiées et mises à jour automatiquement sur Autocentral.',
  path: '/connecter-ma-page'
})

const WHATSAPP_URL = `https://wa.me/${
  PARTNERS_PHONE.intl
}?text=${encodeURIComponent(
  'Bonjour, je veux connecter ma Page Facebook à Autocentral'
)}`

const STEPS = [
  'Connectez-vous avec le compte Facebook qui administre votre Page.',
  'Cochez la Page de votre showroom et acceptez les autorisations.',
  'Vos annonces arrivent sur Autocentral, puis se mettent à jour toutes seules.'
]

// Why the login did not go through (?statut=…, see api/facebook/_oauth.ts).
const PROBLEMS: Record<string, string> = {
  annule: 'Vous avez annulé la connexion. Rien n’a été enregistré.',
  'aucune-page':
    'Facebook ne nous a transmis aucune Page. Recommencez en cochant votre Page, avec un compte qui en est administrateur.',
  refus:
    'Facebook ne nous a pas laissé lire les publications de votre Page. Recommencez en acceptant toutes les autorisations.',
  erreur: 'La connexion avec Facebook n’a pas abouti. Réessayez.'
}

const isMerchantSlug = (s: string) => /^[a-z0-9-]{1,60}$/.test(s)

export default function ConnectPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>
}) {
  const status = String(searchParams.statut ?? '')
  const sellers = String(searchParams.vendeurs ?? '')
    .split(',')
    .filter(isMerchantSlug)
    .slice(0, 20)
  // FACEBOOK_LOGIN_OPEN=true once Meta has validated the app. Meanwhile, its
  // testers get the link with "?testeur" (a status: back from Facebook).
  const isOpen =
    process.env.FACEBOOK_LOGIN_OPEN === 'true' ||
    searchParams.testeur !== undefined ||
    status !== ''
  const problem = Object.hasOwn(PROBLEMS, status) ? PROBLEMS[status] : null

  return (
    <div className='mx-auto w-[92%] max-w-2xl pb-16 pt-24 text-white lg:pt-28'>
      <h1 className='text-2xl font-extrabold tracking-tight lg:text-4xl'>
        Connecter ma Page Facebook
      </h1>

      {status === 'ok' ? (
        <div
          role='status'
          className='mt-6 rounded-2xl bg-surface p-5 ring-1 ring-white/10'
        >
          <p className='flex items-center gap-2 text-lg font-bold'>
            <FontAwesomeIcon
              icon={faCircleCheck}
              className='h-5 w-5 text-success'
            />
            Votre Page est connectée
          </p>
          <p className='mt-2 text-sm leading-relaxed text-ink-300'>
            Nous récupérons vos annonces : elles apparaissent au fur et à
            mesure. Vous n&apos;avez plus rien à faire.
          </p>
          <ul className='mt-4 flex flex-wrap gap-2'>
            {sellers.map((id) => (
              <li key={id}>
                <Link
                  href={`/${id}`}
                  className='inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20'
                >
                  autocentral.tn/{id}
                  <FontAwesomeIcon icon={faArrowRight} className='h-3 w-3' />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <p className='mt-3 text-base leading-relaxed text-ink-300'>
            Vous publiez déjà vos voitures sur Facebook ? Elles peuvent être
            aussi sur Autocentral, gratuitement et sans rien ressaisir.
          </p>

          {problem && (
            <p
              role='alert'
              className='mt-6 flex items-start gap-3 rounded-2xl bg-surface p-4 text-sm leading-relaxed ring-1 ring-white/10'
            >
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                className='mt-0.5 h-4 w-4 shrink-0 text-danger'
              />
              {problem}
            </p>
          )}

          <ol className='mt-8 space-y-4'>
            {STEPS.map((step, i) => (
              <li key={step} className='flex items-start gap-3 text-sm'>
                <span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold'>
                  {i + 1}
                </span>
                <span className='pt-0.5 leading-relaxed'>{step}</span>
              </li>
            ))}
          </ol>

          <FacebookLoginAccess isOpen={isOpen} whatsappUrl={WHATSAPP_URL}>
            <p className='mt-6 text-xs leading-relaxed text-ink-400'>
              Autocentral lit uniquement les publications et les informations
              publiques de votre Page. Nous ne publions rien, ne lisons pas vos
              messages et ne voyons jamais votre mot de passe. Vous pouvez
              retirer l&apos;accès à tout moment dans les réglages de Facebook.
            </p>
          </FacebookLoginAccess>
        </>
      )}

      <a
        href={WHATSAPP_URL}
        target='_blank'
        rel='noopener noreferrer'
        className='mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white'
      >
        <FontAwesomeIcon icon={faWhatsapp} className='h-4 w-4 text-whatsapp' />
        Un problème ? Écrivez-nous sur WhatsApp
      </a>
    </div>
  )
}
