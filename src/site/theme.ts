import { useSyncExternalStore } from 'react'

import { throughLight } from './light'

/** Runs before the first paint, so that a chosen theme never flashes. Without a choice the system decides. */
export const READ_THEME = `try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`

const CHOSEN = 'neoteric-theme'
const system = () => matchMedia('(prefers-color-scheme: dark)')
const now = () => document.documentElement.dataset.theme ?? (system().matches ? 'dark' : 'light')

function set(theme: string) {
  document.documentElement.dataset.theme = theme
  dispatchEvent(new Event(CHOSEN))
  try {
    // The previews are frames of the same site: this also tells them.
    localStorage.setItem('theme', theme)
  } catch {
    // Storage is blocked: the choice lasts until the page closes.
  }
}

/** Day breaks, or night falls. */
export function switchTheme() {
  const theme = now() === 'dark' ? 'light' : 'dark'
  throughLight(theme === 'light' ? 'day' : 'night', () => set(theme))
}

function listen(changed: () => void) {
  const stored = (e: StorageEvent) => {
    if (e.key !== 'theme') return
    if (e.newValue) document.documentElement.dataset.theme = e.newValue
    changed()
  }
  const media = system()
  addEventListener('storage', stored)
  addEventListener(CHOSEN, changed)
  media.addEventListener('change', changed)
  return () => {
    removeEventListener('storage', stored)
    removeEventListener(CHOSEN, changed)
    media.removeEventListener('change', changed)
  }
}

/** The theme, for glass and what it bends. */
export const useTheme = () => useSyncExternalStore(listen, now, () => 'dark') as 'dark' | 'light'
