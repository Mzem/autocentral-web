'use client'

import { useEffect, useState } from 'react'
import type {
  CarModelsByMake,
  ModelListItem
} from '../../api/services/car-model.service'

export type Make = { id: string; name: string }

/**
 * Models often sold in Tunisia which have no technical sheet (old ones mostly),
 * by make id. Only their name is known.
 */
const MODELS_WITHOUT_SHEET: Record<string, string[]> = {
  audi: ['80'],
  chevrolet: ['Optra'],
  citroen: ['AX', 'C15', 'ZX'],
  fiat: ['Palio', 'Siena', 'Uno'],
  ford: ['Escort'],
  haval: ['H2', 'H6', 'Jolion'],
  isuzu: ['Trooper'],
  mercedes: ['190'],
  mitsubishi: ['Canter'],
  nissan: ['Sunny'],
  opel: ['Kadett'],
  peugeot: ['205', '309', '404', '405', '504'],
  renault: ['R9', 'R19', 'R21', 'Super 5'],
  toyota: ['Starlet']
}

export function withMissingModels(
  makeId: string,
  models: ModelListItem[]
): ModelListItem[] {
  const names = new Set(models.map((m) => m.modelName.toLowerCase()))
  const missing = (MODELS_WITHOUT_SHEET[makeId] ?? [])
    .filter((name) => !names.has(name.toLowerCase()))
    .map((modelName) => ({ modelName, modelYears: [] }))
  return [...models, ...missing].sort((a, b) =>
    a.modelName.localeCompare(b.modelName, 'fr', { numeric: true })
  )
}

/** Every make, or `failed` when they could not be loaded. */
export function useMakes(): { makes: Make[]; failed: boolean } {
  const [makes, setMakes] = useState<Make[]>([])
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    fetch('/api/ad-makes')
      .then((res) => res.json())
      .then(setMakes)
      .catch(() => setFailed(true))
  }, [])
  return { makes, failed }
}

/** Models of a make; undefined until they are loaded. */
export function useModels(makeId?: string): ModelListItem[] | undefined {
  const [loaded, setLoaded] = useState<{
    makeId: string
    models: ModelListItem[]
  }>()
  useEffect(() => {
    if (!makeId) return
    let isCurrent = true
    fetch(`/api/car-models?makeId=${encodeURIComponent(makeId)}`)
      .then((res) => res.json() as Promise<CarModelsByMake>)
      .then(({ models }) => models)
      .catch(() => [])
      .then((models) => {
        if (isCurrent)
          setLoaded({ makeId, models: withMissingModels(makeId, models) })
      })
    return () => {
      isCurrent = false
    }
  }, [makeId])
  return loaded && loaded.makeId === makeId ? loaded.models : undefined
}
