import { flushSync } from 'react-dom'

let last: ViewTransition | undefined

/**
 * The theme switch. Daylight climbs the page with the colours of a low sun, and at dusk night comes down over it.
 * Nothing on the page moves: site.css draws the light.
 */
export function throughLight(to: 'day' | 'night', change: () => void) {
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const root = document.documentElement
  // The low sun is an element of its own, so that it can lie over both pages.
  document.querySelector('.low-sun')?.remove()
  const sun = document.createElement('div')
  sun.className = 'low-sun'
  sun.setAttribute('aria-hidden', 'true')
  document.body.append(sun)
  root.dataset.light = to
  const move = document.startViewTransition(() => flushSync(change))
  last = move
  const done = () => {
    // Pressed again before the end: the next change needs what this one would clear away.
    if (last !== move) return
    sun.remove()
    delete root.dataset.light
  }
  move.finished.then(done, done)
}
