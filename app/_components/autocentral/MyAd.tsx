'use client'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import { AD_TOKEN_HEADER, STATE_LABELS, type OwnerAd } from '../../_lib/ownerAd'
import { dotNumber } from '../../helpers'
import { getMerchantKey } from '../../_lib/useMerchantKey'

const inputCls =
  'mt-1 w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-base outline-none focus:border-brand-500 sm:text-sm'
const buttonCls =
  'w-full rounded-lg px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50'

/** "45 000" → 45000; undefined when empty. */
const toNumber = (text: string) => {
  const digits = text.replace(/\D/g, '')
  return digits ? Number(digits) : undefined
}

/**
 * Where a seller without an account manages their ad. The key is in the address
 * of their personal link, after the #.
 */
export default function MyAd() {
  const [token, setToken] = useState<string>()
  const [ad, setAd] = useState<OwnerAd>()
  const [form, setForm] = useState({ price: '', km: '', description: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  /** `keepForm`: what is being typed is not lost by another change. */
  const load = useCallback(async (key: string, keepForm = false) => {
    const res = await fetch('/api/my-ad', {
      headers: { [AD_TOKEN_HEADER]: key }
    }).catch(() => null)
    if (res?.ok) {
      const loaded: OwnerAd = await res.json()
      setAd(loaded)
      if (keepForm) return
      setForm({
        price: dotNumber(loaded.price) ?? '',
        km: dotNumber(loaded.km) ?? '',
        description: loaded.description ?? ''
      })
      return
    }
    setAd(undefined)
    setError(
      res?.status === 404
        ? 'Ce lien ne marche plus. Ouvrez le dernier lien reçu sur WhatsApp, ou demandez-nous-en un nouveau dans la même conversation.'
        : "Impossible de charger l'annonce. Vérifiez votre réseau puis rechargez la page."
    )
  }, [])

  useEffect(() => {
    const read = () => {
      const key = window.location.hash.slice(1)
      setError(key ? '' : 'Ouvrez cette page avec le lien reçu sur WhatsApp.')
      setNotice('')
      setToken(key)
      if (key) load(key)
      else setAd(undefined)
    }
    read()
    // Another link opened in the same tab.
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [load])

  const send = async (
    method: 'PATCH' | 'DELETE',
    done: string,
    changes?: object
  ) => {
    if (!token) return
    setIsBusy(true)
    setError('')
    setNotice('')
    // The admin is not notified of their own changes.
    const authKey = getMerchantKey()
    const res = await fetch('/api/my-ad', {
      method,
      headers: {
        ...(authKey ? { 'x-auth-key': authKey } : {}),
        [AD_TOKEN_HEADER]: token,
        'Content-Type': 'application/json'
      },
      ...(changes ? { body: JSON.stringify(changes) } : {})
    }).catch(() => null)
    if (res?.ok) {
      await load(token, changes !== undefined && 'isSold' in changes)
      setNotice(done)
    } else {
      const answer = await res?.json().catch(() => null)
      setError(
        res?.status === 400 && typeof answer?.error === 'string'
          ? answer.error
          : "Le changement n'a pas été enregistré, réessayez."
      )
    }
    setIsBusy(false)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!ad) return
    const price = toNumber(form.price)
    const km = toNumber(form.km)
    if (!price || price < 500 || price > 9999999)
      return setError('Indiquez un prix entre 500 et 9 999 999 DT.')
    if (km === undefined || km > 1000000)
      return setError('Indiquez un kilométrage entre 0 et 1 000 000 km.')
    const description = form.description.trim()
    send('PATCH', 'Modifications enregistrées.', {
      ...(price !== ad.price ? { price } : {}),
      ...(km !== ad.km ? { km } : {}),
      ...(description !== (ad.description ?? '') ? { description } : {})
    })
  }

  return (
    <div className='mx-auto min-h-screen w-[92%] max-w-xl pb-16 pt-20 text-white'>
      <h1 className='text-2xl font-extrabold'>Mon annonce</h1>

      {ad && (
        <div className='mt-5 overflow-hidden rounded-xl bg-white p-4 text-ink-950 sm:p-6'>
          <div className='flex items-center gap-4'>
            <img
              src={ad.image}
              alt=''
              className='h-20 w-28 shrink-0 rounded-lg object-cover'
            />
            <div className='min-w-0'>
              <p className='text-lg font-extrabold leading-tight'>
                {ad.make} {ad.model} {ad.year}
              </p>
              <p className='mt-1 text-sm font-semibold text-ink-500'>
                {STATE_LABELS[ad.state]}
              </p>
              {(ad.state === 'online' || ad.state === 'sold') && (
                <a
                  href={`/annonces/${ad.id}`}
                  className='text-sm font-semibold text-brand-500 underline'
                >
                  Voir l&apos;annonce
                </a>
              )}
            </div>
          </div>

          {ad.state === 'deleted' ? (
            <p className='mt-5 text-sm text-ink-600'>
              Cette annonce n&apos;est plus visible sur le site.
            </p>
          ) : (
            <>
              <form onSubmit={save} className='mt-5 space-y-4'>
                <div className='grid grid-cols-2 gap-3'>
                  <label className='text-sm font-semibold'>
                    Prix (DT)
                    <input
                      inputMode='numeric'
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className={inputCls}
                    />
                  </label>
                  <label className='text-sm font-semibold'>
                    Kilométrage
                    <input
                      inputMode='numeric'
                      value={form.km}
                      onChange={(e) => setForm({ ...form, km: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                </div>
                <label className='block text-sm font-semibold'>
                  Description
                  <textarea
                    rows={6}
                    maxLength={3000}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className={inputCls}
                  />
                </label>
                <button
                  type='submit'
                  disabled={isBusy}
                  className={`${buttonCls} bg-brand-500`}
                >
                  Enregistrer
                </button>
              </form>
              <div className='mt-3 grid grid-cols-2 gap-3 border-t border-ink-100 pt-3'>
                <button
                  type='button'
                  disabled={isBusy}
                  onClick={() =>
                    ad.state === 'sold'
                      ? send('PATCH', 'Annonce remise en vente.', {
                          isSold: false
                        })
                      : send('PATCH', 'Annonce marquée vendue.', {
                          isSold: true
                        })
                  }
                  className={`${buttonCls} bg-ink-950`}
                >
                  {ad.state === 'sold' ? 'Remettre en vente' : 'Marquer vendue'}
                </button>
                <button
                  type='button'
                  disabled={isBusy}
                  onClick={() =>
                    confirm(
                      'Supprimer votre annonce ? Vous ne pourrez pas la remettre en ligne.'
                    ) && send('DELETE', 'Annonce supprimée.')
                  }
                  className={`${buttonCls} bg-danger`}
                >
                  Supprimer
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {notice && (
        <p role='status' className='mt-4 text-sm font-semibold text-success'>
          {notice}
        </p>
      )}
      {error && (
        <p role='alert' className='mt-4 text-sm font-semibold text-brand-300'>
          {error}
        </p>
      )}
    </div>
  )
}
