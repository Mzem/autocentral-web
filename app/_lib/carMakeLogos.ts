import fs from 'fs'
import path from 'path'

let cache: Set<string> | null = null

/** Ids of the brands that have a local SVG logo in /public/car-makes. */
export function localCarMakeLogoIds(): Set<string> {
  if (cache) return cache
  try {
    cache = new Set(
      fs
        .readdirSync(path.join(process.cwd(), 'public', 'car-makes'))
        .filter((file) => file.endsWith('.svg'))
        .map((file) => file.replace(/\.svg$/, ''))
    )
  } catch {
    cache = new Set()
  }
  return cache
}
