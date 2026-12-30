import { flushSync } from 'react-dom'

const moves = () => 'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lets a band of silk cross the page: ahead of it stands what was, behind it what `change` makes. */
export function sweep(tone: string, change: () => void) {
  if (!moves()) return change()
  const root = document.documentElement
  root.dataset.sweep = tone
  document.startViewTransition(() => flushSync(change)).finished.finally(() => delete root.dataset.sweep)
}

/** Goes to a page, and turns `from` into the preview there. */
export function morph(from: Element | null | undefined, go: () => Promise<unknown>) {
  if (!from || !moves()) return void go()
  const root = document.documentElement
  const card = from as HTMLElement
  card.style.viewTransitionName = 'part'
  root.dataset.morph = ''
  const move = document.startViewTransition(async () => {
    await go()
    card.style.viewTransitionName = ''
  })
  const done = () => {
    card.style.viewTransitionName = ''
    delete root.dataset.morph
  }
  // When the page takes too long, the browser gives up the movement. The page still comes.
  move.ready.catch(() => {})
  move.finished.then(done, done)
}
