/** Line of a list of ads, between those of the partner sellers and the others. */
export default function OtherSitesDivider() {
  return (
    <li className='col-span-full flex list-none items-center gap-4 pt-2'>
      <span className='h-px flex-1 bg-ink-200' />
      <h2 className='text-sm font-bold text-ink-700 lg:text-base'>
        Annonces venant d&apos;autres sites
      </h2>
      <span className='h-px flex-1 bg-ink-200' />
    </li>
  )
}
