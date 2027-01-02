'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalculator, faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import type {
  CarModelsByMake,
  Engine,
  ModelListItem
} from '../../../../api/services/car-model.service'
import { estimationPath } from '../../../_lib/estimate'
import { lightPhoto } from '../../../_lib/lightPhoto'
import { MAX_AD_PHOTOS, TRAP_FIELD } from '../../../_lib/submittedAd'
import { Fuel, fuelLabel, regionsSelect } from '../../../types'
import MakeOptions from '../../MakeOptions'
import ImagesEditor from '../../tunisiancars/ImagesEditor'
import WhyPostHere from './WhyPostHere'

const OLDEST_YEAR = 1970
const OTHER = 'other'
// 16px on phones: iOS zooms in on smaller fields.
const inputCls =
  'mt-1 w-full rounded-lg border border-ink-200 px-3 py-2.5 text-base outline-none focus:border-brand-500 disabled:bg-ink-50 disabled:text-ink-400 sm:text-sm'

const digits = (text: string) => text.replace(/\D/g, '')

/** "+216 24 660 559" → "24660559" */
const localPhone = (text: string) => digits(text).replace(/^(00)?216/, '')

const engineLabel = (engine: Engine) =>
  [engine.engineName, engine.hp && `${engine.hp} ch`, fuelLabel(engine.fuel)]
    .filter(Boolean)
    .join(' · ')

/**
 * Engines sold the year of the car: those of its generation, then those of the
 * one before, as a car is often registered after the new one came out.
 */
function enginesOf(model: ModelListItem | undefined, year: string) {
  const generations = [...(model?.modelYears ?? [])]
    .sort((a, b) => Number(b.year) - Number(a.year))
    .filter((generation) => Number(generation.year) <= Number(year))
    .slice(0, 2)
  return generations.map((generation) => ({
    year: generation.year,
    engines: [...generation.engines].sort(
      (a, b) =>
        (a.fuel ?? '').localeCompare(b.fuel ?? '') || (a.hp ?? 0) - (b.hp ?? 0)
    )
  }))
}

function Field({
  label,
  wide = false,
  children
}: {
  label: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <label className={`block ${wide ? 'col-span-2' : ''}`}>
      <span className='text-xs font-semibold text-ink-600'>{label}</span>
      {children}
    </label>
  )
}

/**
 * Ad of a visitor: the car is picked in the technical sheets (or typed when it
 * is not there). The ad is only online once the site admin has accepted it.
 */
export default function SubmitAdForm({ onDone }: { onDone: () => void }) {
  const [makes, setMakes] = useState<{ id: string; name: string }[]>([])
  const [catalog, setCatalog] = useState<CarModelsByMake | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [form, setForm] = useState({
    makeId: '',
    modelName: '',
    otherModel: '',
    year: '',
    engineId: '',
    fuel: '',
    gearbox: '',
    km: '',
    price: '',
    cv: '',
    regionId: '',
    phone: '',
    description: '',
    trap: ''
  })
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState('')

  const set = (fields: Partial<typeof form>) =>
    setForm((f) => ({ ...f, ...fields }))

  useEffect(() => {
    fetch('/api/ad-makes')
      .then((res) => res.json())
      .then(setMakes)
      .catch(() => setError('Chargement impossible, réessayez plus tard.'))
  }, [])

  const { makeId } = form
  useEffect(() => {
    setCatalog(null)
    if (!makeId) return
    let isCurrent = true
    fetch(`/api/car-models?makeId=${encodeURIComponent(makeId)}`)
      .then((res) => res.json())
      .catch(() => ({ models: [] }))
      .then((loaded) => isCurrent && setCatalog(loaded))
    return () => {
      isCurrent = false
    }
  }, [makeId])

  const isOtherModel = form.modelName === OTHER
  const generations = enginesOf(
    catalog?.models.find((m) => m.modelName === form.modelName),
    form.year
  )
  const engine = generations
    .flatMap((generation) => generation.engines)
    .find((e) => e.id === form.engineId)
  // Its fuel is known.
  const asksFuel = !engine?.fuel

  const pickEngine = (engineId: string) => {
    const picked = generations
      .flatMap((generation) => generation.engines)
      .find((e) => e.id === engineId)
    set({
      engineId,
      fuel: picked?.fuel ?? '',
      cv: picked?.cv ? String(picked.cv) : ''
    })
  }

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    const phone = localPhone(form.phone)
    if (!/^[2459]\d{7}$/.test(phone))
      return setError('Indiquez un numéro de portable tunisien (8 chiffres).')
    if (files.length === 0) return setError('Ajoutez au moins une photo.')

    const body = new FormData()
    const fields: Record<string, string> = {
      makeId,
      ...(engine
        ? { carEngineId: engine.id }
        : { model: isOtherModel ? form.otherModel.trim() : form.modelName }),
      year: form.year,
      km: digits(form.km),
      price: digits(form.price),
      fuel: form.fuel,
      gearbox: form.gearbox,
      cv: form.cv,
      regionId: form.regionId,
      phone,
      description: form.description.trim(),
      [TRAP_FIELD]: form.trap
    }
    Object.entries(fields).forEach(
      ([name, value]) => value && body.append(name, value)
    )
    // The first one is the main photo.
    files.forEach((file) => body.append('files', file))

    setIsSending(true)
    try {
      const res = await fetch('/api/submitted-ads', { method: 'POST', body })
      if (res.ok) return setIsSent(true)
      const answer = await res.json().catch(() => null)
      setError(
        res.status === 400 && typeof answer?.error === 'string'
          ? answer.error
          : "L'envoi a échoué, réessayez dans un moment."
      )
    } catch {
      setError('Pas de connexion. Vérifiez votre réseau puis réessayez.')
    } finally {
      setIsSending(false)
    }
  }

  if (isSent)
    return (
      <div className='py-10 text-center'>
        <FontAwesomeIcon
          icon={faCircleCheck}
          className='h-12 w-12 text-success'
        />
        <p className='mt-4 text-lg font-extrabold'>Annonce bien reçue</p>
        <p className='mx-auto mt-2 max-w-sm text-sm text-ink-600'>
          Nous vous écrivons sur WhatsApp pour confirmer. Votre annonce est
          ensuite mise en ligne.
        </p>
        <button
          type='button'
          onClick={onDone}
          className='mt-6 rounded-lg bg-ink-950 px-6 py-3 text-sm font-semibold text-white hover:bg-ink-800'
        >
          Fermer
        </button>
      </div>
    )

  const years = Array.from(
    { length: new Date().getFullYear() - OLDEST_YEAR + 1 },
    (_, i) => String(new Date().getFullYear() - i)
  )
  const empty = <option value=''>Choisir</option>

  return (
    <form onSubmit={send}>
      <WhyPostHere />
      <div className='grid grid-cols-2 gap-x-3 gap-y-4'>
        <Field label='Marque *'>
          <select
            required
            value={makeId}
            onChange={(e) =>
              set({
                makeId: e.target.value,
                modelName: '',
                otherModel: '',
                engineId: '',
                fuel: '',
                cv: ''
              })
            }
            className={inputCls}
          >
            {empty}
            <MakeOptions
              makes={makes.map(({ id, name }) => ({ value: id, name }))}
            />
          </select>
        </Field>
        <Field label='Modèle *'>
          <select
            required
            disabled={!catalog}
            value={form.modelName}
            onChange={(e) =>
              set({ modelName: e.target.value, engineId: '', fuel: '', cv: '' })
            }
            className={inputCls}
          >
            {empty}
            {catalog?.models.map(({ modelName }) => (
              <option key={modelName} value={modelName}>
                {modelName}
              </option>
            ))}
            <option value={OTHER}>Autre modèle</option>
          </select>
        </Field>
        {isOtherModel && (
          <Field label='Nom du modèle *' wide>
            <input
              required
              maxLength={60}
              value={form.otherModel}
              onChange={(e) => set({ otherModel: e.target.value })}
              className={inputCls}
            />
          </Field>
        )}
        <Field label='Année *'>
          <select
            required
            value={form.year}
            onChange={(e) =>
              set({ year: e.target.value, engineId: '', fuel: '', cv: '' })
            }
            className={inputCls}
          >
            {empty}
            {years.map((year) => (
              <option key={year}>{year}</option>
            ))}
          </select>
        </Field>
        <Field label='Boîte *'>
          <select
            required
            value={form.gearbox}
            onChange={(e) => set({ gearbox: e.target.value })}
            className={inputCls}
          >
            {empty}
            <option>Manuelle</option>
            <option>Automatique</option>
          </select>
        </Field>
        {generations.length > 0 && (
          <Field label='Moteur *' wide>
            <select
              required
              value={form.engineId}
              onChange={(e) => pickEngine(e.target.value)}
              className={inputCls}
            >
              {empty}
              {generations.map(({ year, engines }) => (
                <optgroup key={year} label={`Modèle sorti en ${year}`}>
                  {engines.map((e) => (
                    <option key={e.id} value={e.id}>
                      {engineLabel(e)}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value={OTHER}>Autre / je ne sais pas</option>
            </select>
          </Field>
        )}
        {asksFuel && (
          <Field label='Carburant *'>
            <select
              required
              value={form.fuel}
              onChange={(e) => set({ fuel: e.target.value })}
              className={inputCls}
            >
              {empty}
              {Object.values(Fuel).map((fuel) => (
                <option key={fuel} value={fuel}>
                  {fuelLabel(fuel)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label='Puissance fiscale (CV) *'>
          <input
            required
            type='number'
            inputMode='numeric'
            min={2}
            max={99}
            value={form.cv}
            onChange={(e) => set({ cv: e.target.value })}
            className={inputCls}
          />
        </Field>
        {/* A full row when nothing is left to go next to it. */}
        <Field label='Kilométrage *' wide={asksFuel}>
          <input
            required
            inputMode='numeric'
            maxLength={9}
            placeholder='120 000'
            value={form.km}
            onChange={(e) => set({ km: e.target.value })}
            className={inputCls}
          />
        </Field>
        <div className='col-span-2 flex items-end gap-2'>
          <div className='flex-1'>
            <Field label='Prix (DT) *'>
              <input
                required
                inputMode='numeric'
                maxLength={10}
                placeholder='45 000'
                value={form.price}
                onChange={(e) => set({ price: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          {/* New tab: the form stays as it is. */}
          <a
            href={estimationPath({
              make: makes.find((make) => make.id === makeId)?.name,
              model: isOtherModel ? form.otherModel : form.modelName,
              year: form.year,
              km: digits(form.km),
              cv: form.cv,
              fuel: form.fuel,
              gearbox: form.gearbox
            })}
            target='_blank'
            rel='noopener'
            className='flex items-center gap-2 rounded-lg border border-brand-500 bg-brand-500 px-5 py-2.5 text-base font-bold text-white transition-colors hover:bg-brand-600 sm:text-sm'
          >
            <FontAwesomeIcon icon={faCalculator} className='h-4 w-4' />
            Estimer
          </a>
        </div>
        <Field label='Région *'>
          <select
            required
            value={form.regionId}
            onChange={(e) => set({ regionId: e.target.value })}
            className={inputCls}
          >
            {empty}
            {regionsSelect.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label='Numéro WhatsApp *'>
          <input
            required
            type='tel'
            autoComplete='tel'
            maxLength={20}
            placeholder='20 123 456'
            value={form.phone}
            onChange={(e) => set({ phone: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label='Description' wide>
          <textarea
            rows={3}
            maxLength={3000}
            placeholder='État, options, entretien…'
            value={form.description}
            onChange={(e) => set({ description: e.target.value })}
            className={inputCls}
          />
        </Field>
        <div className='col-span-2'>
          <span className='text-xs font-semibold text-ink-600'>Photos *</span>
          <div className='mt-1'>
            <ImagesEditor
              max={MAX_AD_PHOTOS}
              prepare={lightPhoto}
              onChange={setFiles}
            />
          </div>
        </div>
        {/* For robots only: a person does not see it. */}
        <input
          tabIndex={-1}
          aria-hidden
          autoComplete='off'
          name={TRAP_FIELD}
          value={form.trap}
          onChange={(e) => set({ trap: e.target.value })}
          className='absolute -left-[9999px] h-0 w-0 opacity-0'
        />
      </div>

      {error && (
        <p role='alert' className='mt-3 text-sm font-semibold text-danger'>
          {error}
        </p>
      )}
      <button
        type='submit'
        disabled={isSending}
        className='mt-4 w-full rounded-lg bg-brand-500 px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-600 disabled:opacity-60'
      >
        {isSending ? 'Envoi en cours…' : 'Envoyer mon annonce'}
      </button>
    </form>
  )
}
