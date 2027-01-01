/**
 * Keeps React working on a page translated by the browser.
 *
 * Google Translate (built in Chrome) replaces every text node with a <font>
 * element. React still holds the original node: removing it, inserting before
 * it or changing it then throws, and the whole page is replaced by the error
 * page (https://github.com/facebook/react/issues/11538).
 *
 * This remembers which <font> stands for which text node, and applies to the
 * <font> what React asks for the text. Nothing changes on a page that is not
 * translated.
 *
 * Inlined as is in the page (see `app/layout.tsx`), before React starts: it
 * can't use anything from outside its body.
 */
export function installTranslateGuard(): void {
  const proto = Node.prototype
  const { removeChild, insertBefore } = proto
  const nodeValue = Object.getOwnPropertyDescriptor(proto, 'nodeValue')
  if (!nodeValue || !nodeValue.set || !nodeValue.get) return
  const { get, set } = nodeValue
  const standIns = new WeakMap<Node, Node>()

  new MutationObserver((records) => {
    records.forEach(({ removedNodes, previousSibling }) => {
      // The <font> is inserted just before the text, which is then removed.
      const removed = removedNodes[0]
      if (
        removed &&
        removed.nodeType === 3 &&
        previousSibling &&
        previousSibling.nodeName === 'FONT'
      )
        standIns.set(removed, previousSibling)
    })
  }).observe(document, { childList: true, subtree: true })

  /** The <font> displayed in `parent` instead of `node`, if any. */
  const standIn = (parent: Node | null, node: Node): Node | null => {
    const font = standIns.get(node)
    return font && font.parentNode && (!parent || font.parentNode === parent)
      ? font
      : null
  }

  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (!child || child.parentNode === this)
      return removeChild.call(this, child) as T
    const font = standIn(this, child)
    if (font) removeChild.call(this, font)
    // Otherwise the node is already gone, as asked.
    return child
  }

  proto.insertBefore = function <T extends Node>(
    this: Node,
    node: T,
    before: Node | null
  ): T {
    const reference =
      before && before.parentNode !== this ? standIn(this, before) : before
    return insertBefore.call(this, node, reference) as T
  }

  Object.defineProperty(proto, 'nodeValue', {
    ...nodeValue,
    get,
    set(this: Node, value: string | null) {
      set.call(this, value)
      // The new text takes its place back; the browser translates it again.
      const font =
        this.nodeType === 3 && !this.parentNode ? standIn(null, this) : null
      if (font && font.parentNode) font.parentNode.replaceChild(this, font)
    }
  })
}
