'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faXmark } from '@fortawesome/free-solid-svg-icons'

// Only downloaded by those who open it.
const SubmitAdForm = dynamic(() => import('./SubmitAdForm'), {
  ssr: false,
  loading: () => <p className='py-16 text-center text-sm'>Chargement…</p>
})

/** "+ Ajouter une annonce": opens the form over the page. */
export default function AddAdButton({
  className,
  children = 'Ajouter une annonce'
}: {
  className: string
  /** Shorter text where there is little room. */
  children?: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  useEffect(() => {
    if (!isOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isOpen])

  return (
    <>
      <button
        type='button'
        onClick={() => setIsOpen(true)}
        aria-label='Ajouter une annonce'
        className={className}
      >
        <FontAwesomeIcon icon={faPlus} className='h-4 w-4' />
        {children}
      </button>
      {/* A click outside does not close it: the form would be lost. */}
      {isOpen &&
        createPortal(
          <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm sm:p-6'>
            <div
              role='dialog'
              aria-modal='true'
              aria-labelledby='submit-ad-title'
              className='flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white text-ink-950 shadow-2xl sm:h-auto sm:max-h-[94vh] sm:rounded-xl'
            >
              <div className='flex items-center justify-between border-b border-ink-100 px-4 py-3 sm:px-6'>
                <h2
                  id='submit-ad-title'
                  className='font-sans text-lg font-extrabold'
                >
                  Ajouter une annonce
                </h2>
                <button
                  type='button'
                  onClick={close}
                  aria-label='Fermer'
                  className='-m-2 p-2 text-ink-500 hover:text-ink-950'
                >
                  <FontAwesomeIcon icon={faXmark} className='block h-5 w-5' />
                </button>
              </div>
              <div className='overflow-y-auto px-4 py-4 sm:px-6'>
                <SubmitAdForm onDone={close} />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
