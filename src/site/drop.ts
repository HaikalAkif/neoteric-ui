import { flushSync } from 'react-dom'

// The theme switch. Light is a drop of glass: it opens from the button until it holds the whole page, and closes into it
// again when the page goes dark. Its rim pulls in the page around it, like the rim of a pane.
//
// Only Chromium can bend what is behind an element, with an SVG filter. Elsewhere the rim is frosted: see site.css.

/** The part of the drop's radius that bends. site.css knows it as well. */
const RIM = 0.24
/** How far outside the drop its rim looks, in shares of the radius. */
const REACH = 0.24
const TIME = 1000

/** Red says how far to look sideways, green how far up or down. The middle value stays where it is. */
function picture() {
  const side = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const ctx = canvas.getContext('2d')!
  const data = ctx.createImageData(side, side)
  for (let i = 0; i < side * side; i++) {
    const x = ((i % side) + 0.5) / (side / 2) - 1
    const y = (Math.floor(i / side) + 0.5) / (side / 2) - 1
    const far = Math.hypot(x, y) || 1
    const into = Math.min(1, Math.max(0, (far - 1 + RIM) / RIM))
    // Steeper towards the edge, as a round rim is.
    const bend = (1 - Math.sqrt(1 - into * into)) / far
    data.data.set([127.5 + 127.5 * bend * x, 127.5 + 127.5 * bend * y, 128, 255], i * 4)
  }
  ctx.putImageData(data, 0, 0)
  return canvas.toDataURL()
}

function make() {
  const drop = document.createElement('div')
  drop.className = 'theme-drop'
  drop.setAttribute('aria-hidden', 'true')
  drop.innerHTML = `<svg><filter id="theme-drop" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feImage href="${picture()}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="0.6"/></filter></svg>`
  return drop
}

let drop: HTMLElement | undefined
let last: ViewTransition | undefined

/** Opens a drop of light from `from`, or closes it there. `change` makes the new page. */
export function throughGlass(light: boolean, from: Element | null, change: () => void) {
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const root = document.documentElement
  const box = from?.getBoundingClientRect()
  // Without the button in sight, the drop is at the top right, where the button would be.
  const [x, y] = box?.width && box.bottom > 0 ? [box.x + box.width / 2, box.y + box.height / 2] : [innerWidth - 40, 40]
  // The rim has to be off the page at the end, so the clear part reaches the farthest corner.
  const whole = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / (1 - RIM)

  drop ??= make()
  document.body.append(drop)
  const image = drop.querySelector('feImage')!
  const bend = drop.querySelector('feDisplacementMap')!
  const place = (r: number) => {
    for (const [name, value] of Object.entries({ x: x - r, y: y - r, width: 2 * r, height: 2 * r })) image.setAttribute(name, String(value))
    bend.setAttribute('scale', String(2 * REACH * r))
  }
  place(1)
  root.dataset.drop = light ? 'opens' : 'closes'
  // The others say that they can, and then draw nothing. This name is Chromium's alone.
  if ('userAgentData' in navigator) root.dataset.bends = ''

  const move = document.startViewTransition(() => flushSync(change))
  last = move
  move.ready.then(() => {
    const animate = (part: string, frames: Keyframe[]) =>
      root.animate(light ? frames : [...frames].reverse(), { duration: TIME, fill: 'both', easing: light ? 'cubic-bezier(0.6, 0, 0.3, 1)' : 'cubic-bezier(0.6, 0, 0.35, 1)', pseudoElement: `::view-transition-${part}` })
    animate(light ? 'new(root)' : 'old(root)', [0, whole].map((r) => ({ clipPath: `circle(${r}px at ${x}px ${y}px)` })))
    const glass = animate('group(theme-drop)', [0, whole].map((r) => ({ '--drop': `${r}px`, '--drop-at': `${x}px ${y}px` })))
    const follow = () => {
      if (last !== move || glass.playState === 'finished') return
      place(Math.max(1, parseFloat(getComputedStyle(root, '::view-transition-group(theme-drop)').getPropertyValue('--drop')) || 1))
      requestAnimationFrame(follow)
    }
    follow()
  }, () => {})
  const done = () => {
    // Pressed again before the end: the new drop needs what this one would clear away.
    if (last !== move) return
    drop?.remove()
    delete root.dataset.drop
  }
  move.finished.then(done, done)
}
