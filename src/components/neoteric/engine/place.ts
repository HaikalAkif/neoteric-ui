/** Keeps something that opens beside its button on the screen: above when there is no room below, and never past the sides. */
export function keepOnScreen(el: HTMLElement) {
  const root = el.offsetParent?.getBoundingClientRect()
  if (!root) return
  const EDGE = 12
  const { offsetWidth: w, offsetHeight: h } = el
  const wantsUp = el.dataset.side === 'top'
  const below = innerHeight - root.bottom - EDGE
  const above = root.top - EDGE
  el.toggleAttribute('data-up', wantsUp ? above > h + 8 || above > below : below < h + 8 && above > below)
  const left = root.left + el.offsetLeft - (el.dataset.align === 'center' ? w / 2 : 0)
  const shift = Math.max(EDGE - left, Math.min(0, innerWidth - EDGE - left - w))
  el.style.marginLeft = shift ? `${shift}px` : ''
}
