import { arabicLabel } from '../_lib/arabic'

/**
 * A short label, in French. On a page that the browser translates to Arabic,
 * our own wording replaces the automatic one (see `[data-ar]` in globals.css).
 */
export default function Label({ children }: { children: string }) {
  const arabic = arabicLabel(children)
  return arabic ? <span data-ar={arabic}>{children}</span> : <>{children}</>
}
