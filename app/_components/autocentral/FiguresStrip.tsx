import type { HomeFigures } from '../../../api/services/home-figures.service'
import { dotNumber } from '../../helpers'

/** Seconds on screen per figure. */
const PACE_SECONDS = 7

/** A figure is only shown once it is worth it. */
const figures = (f: HomeFigures): string[] =>
  (
    [
      [f.ads >= 100, `${dotNumber(f.ads)} voitures d'occasion en ligne`],
      [
        f.adsOfTheWeek >= 20,
        `${dotNumber(f.adsOfTheWeek)} nouvelles annonces cette semaine`
      ],
      [f.views >= 1000, `${dotNumber(f.views)} vues d'annonces en 30 jours`],
      [
        f.contacts >= 100,
        `${dotNumber(f.contacts)} contacts avec les vendeurs en 30 jours`
      ],
      [
        !!f.topModel && f.topModel.count >= 10,
        `La plus proposée : ${f.topModel?.name} (${f.topModel?.count} annonces)`
      ],
      [
        f.newModels >= 50,
        `${dotNumber(f.newModels)} modèles neufs avec leur prix`
      ],
      [f.engines >= 500, `${dotNumber(f.engines)} fiches techniques`]
    ] as [boolean, string][]
  )
    .filter(([isShown]) => isShown)
    .map(([, text]) => text)

/** One line under the hero, sliding from right to left without an end. */
export default function FiguresStrip({ data }: { data?: HomeFigures }) {
  const texts = data ? figures(data) : []
  if (texts.length < 2) return null
  const list = (isCopy: boolean) => (
    <ul
      aria-hidden={isCopy || undefined}
      className={`flex min-w-full shrink-0 justify-around ${
        isCopy ? 'motion-reduce:hidden' : ''
      }`}
    >
      {texts.map((text) => (
        <li
          key={text}
          className='flex list-none items-center whitespace-nowrap px-4 before:mr-8 before:h-1 before:w-1 before:rounded-full before:bg-white/60'
        >
          {text}
        </li>
      ))}
    </ul>
  )
  return (
    <div className='overflow-hidden bg-brand-500 pt-0.5 text-[0.72rem] font-semibold leading-[1.125rem] text-white motion-reduce:overflow-x-auto'>
      {/* As wide as both lists: half of it is exactly one list. */}
      <div
        className='flex w-max min-w-[200%] animate-strip hover:[animation-play-state:paused] motion-reduce:animate-none'
        style={{ animationDuration: `${texts.length * PACE_SECONDS}s` }}
      >
        <div className='flex flex-1'>{list(false)}</div>
        <div className='flex flex-1'>{list(true)}</div>
      </div>
    </div>
  )
}
