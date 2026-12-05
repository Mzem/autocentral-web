'use client'

import { useMemo, useRef, useState } from 'react'
import type { NewCarPricePoint } from '../../../api/services/new-cars.service'
import { dotNumber } from '../../helpers'

const W = 640
const H = 200
const PAD = { top: 16, right: 16, bottom: 28, left: 64 }

function toTime(date: string): number {
  return new Date(`${date}T00:00:00Z`).getTime()
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  })
}

/**
 * New price over time for ONE version: a step line (a price holds until it
 * changes), a marker on each change, a crosshair that snaps to the nearest
 * change with its tooltip, and the same data as a table under it.
 */
export default function PriceHistoryChart({
  points,
  ongoing
}: {
  points: NewCarPricePoint[]
  /** Still on sale: the last price holds until today. */
  ongoing: boolean
}) {
  const [active, setActive] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  const sorted = useMemo(
    () => [...points].sort((a, b) => toTime(a.date) - toTime(b.date)),
    [points]
  )

  const geometry = useMemo(() => {
    if (sorted.length === 0) return null
    const start = toTime(sorted[0].date)
    const lastPoint = toTime(sorted[sorted.length - 1].date)
    const end = Math.max(
      ongoing ? Date.now() : lastPoint,
      start + 86400000 * 30
    )
    const prices = sorted.map((p) => p.price)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    const span = max - min || max * 0.1
    const yMin = min - span * 0.15
    const yMax = max + span * 0.15
    const x = (t: number) =>
      PAD.left + ((t - start) / (end - start)) * (W - PAD.left - PAD.right)
    const y = (price: number) =>
      PAD.top +
      (1 - (price - yMin) / (yMax - yMin)) * (H - PAD.top - PAD.bottom)

    // Step-after path: horizontal until the next change, then vertical.
    let d = ''
    sorted.forEach((point, i) => {
      const px = x(toTime(point.date))
      const py = y(point.price)
      if (i === 0) d += `M${px},${py}`
      else d += `H${px}V${py}`
    })
    d += `H${x(end)}`

    const years: number[] = []
    for (
      let year = new Date(start).getUTCFullYear() + 1;
      year <= new Date(end).getUTCFullYear();
      year++
    )
      years.push(year)
    const yearTicks = years
      .map((year) => ({ year, px: x(Date.UTC(year, 0, 1)) }))
      .filter(
        (tick, i, all) => all.length <= 8 || i % Math.ceil(all.length / 8) === 0
      )

    return {
      d,
      x,
      y,
      min,
      max,
      markers: sorted.map((point) => ({
        px: x(toTime(point.date)),
        py: y(point.price)
      })),
      yearTicks
    }
  }, [sorted, ongoing])

  if (!geometry) return null

  const nearest = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const vx = ((clientX - rect.left) / rect.width) * W
    let best = 0
    geometry.markers.forEach((m, i) => {
      if (Math.abs(m.px - vx) < Math.abs(geometry.markers[best].px - vx))
        best = i
    })
    setActive(best)
  }

  const activePoint = active !== null ? sorted[active] : null
  const activeMarker = active !== null ? geometry.markers[active] : null

  return (
    <figure className='w-full'>
      <div className='relative'>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className='h-auto w-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40'
          role='img'
          aria-label={`Évolution du prix neuf : de ${dotNumber(
            sorted[0].price
          )} DT à ${dotNumber(sorted[sorted.length - 1].price)} DT`}
          tabIndex={0}
          onPointerMove={(e) => nearest(e.clientX)}
          onPointerDown={(e) => nearest(e.clientX)}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault()
              const step = e.key === 'ArrowRight' ? 1 : -1
              setActive((current) =>
                Math.min(
                  sorted.length - 1,
                  Math.max(
                    0,
                    (current ?? (step > 0 ? -1 : sorted.length)) + step
                  )
                )
              )
            }
          }}
        >
          {/* Recessive frame: min / max price lines and year ticks. */}
          {[geometry.min, geometry.max].map((price) => (
            <g key={price}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={geometry.y(price)}
                y2={geometry.y(price)}
                className='stroke-ink-100'
                strokeWidth={1}
              />
              <text
                x={PAD.left - 8}
                y={geometry.y(price) + 4}
                textAnchor='end'
                className='fill-ink-500 text-[11px]'
              >
                {dotNumber(price)}
              </text>
            </g>
          ))}
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={H - PAD.bottom}
            y2={H - PAD.bottom}
            className='stroke-ink-200'
            strokeWidth={1}
          />
          {geometry.yearTicks.map((tick) => (
            <text
              key={tick.year}
              x={tick.px}
              y={H - PAD.bottom + 18}
              textAnchor='middle'
              className='fill-ink-500 text-[11px]'
            >
              {tick.year}
            </text>
          ))}

          <path
            d={geometry.d}
            fill='none'
            className='stroke-brand-500'
            strokeWidth={2}
            strokeLinejoin='round'
            strokeLinecap='round'
          />

          {activeMarker && (
            <line
              x1={activeMarker.px}
              x2={activeMarker.px}
              y1={PAD.top}
              y2={H - PAD.bottom}
              className='stroke-ink-300'
              strokeWidth={1}
            />
          )}
          {geometry.markers.map((m, i) => (
            <circle
              key={i}
              cx={m.px}
              cy={m.py}
              r={active === i ? 5.5 : 4}
              className='fill-brand-500 stroke-white'
              strokeWidth={2}
            />
          ))}
        </svg>

        {activePoint && activeMarker && (
          <div
            className='pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-ink-950 px-2.5 py-1.5 text-xs text-white shadow-lg'
            style={{
              left: `${(activeMarker.px / W) * 100}%`,
              top: `${(activeMarker.py / H) * 100}%`,
              marginTop: -10
            }}
          >
            <span className='mr-1.5 inline-block h-0.5 w-3 rounded bg-brand-500 align-middle' />
            <span className='text-white/70'>
              {formatDate(activePoint.date)}
            </span>{' '}
            <b className='font-semibold'>{dotNumber(activePoint.price)} DT</b>
          </div>
        )}
      </div>

      {/* Same data, readable without the chart. */}
      <figcaption className='mt-3'>
        <table className='w-full text-left text-xs text-ink-700 lg:text-sm'>
          <thead className='text-ink-500'>
            <tr>
              <th className='py-1 font-medium'>Depuis</th>
              <th className='py-1 text-right font-medium'>Prix neuf</th>
              <th className='py-1 text-right font-medium'>Variation</th>
            </tr>
          </thead>
          <tbody>
            {sorted
              .map((point, i) => ({ point, previous: sorted[i - 1] }))
              .reverse()
              .map(({ point, previous }) => {
                const change = previous
                  ? ((point.price - previous.price) / previous.price) * 100
                  : null
                return (
                  <tr key={point.date} className='border-t border-ink-100'>
                    <td className='py-1.5'>{formatDate(point.date)}</td>
                    <td className='py-1.5 text-right font-semibold text-ink-900'>
                      {dotNumber(point.price)} DT
                    </td>
                    <td className='py-1.5 text-right'>
                      {change === null
                        ? '-'
                        : `${change > 0 ? '+' : ''}${change.toFixed(1)} %`}
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </figcaption>
    </figure>
  )
}
