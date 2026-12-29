import { useSyncExternalStore } from 'react'

import { DEFAULT_LOOK, type Look } from '@/components/neoteric/engine/look'

/** The glass a visitor has made. It stays from page to page, and the previews wear it. */
export type Glass = Look & { corners: number }

export const STANDARD: Glass = { ...DEFAULT_LOOK, corners: 100 }
export const KNOBS: { key: keyof Glass; label: string; max: number }[] = [
  { key: 'frost', label: 'Frost', max: 100 },
  { key: 'tint', label: 'Tint', max: 100 },
  { key: 'refraction', label: 'Bend', max: 100 },
  { key: 'saturation', label: 'Colour', max: 100 },
  { key: 'corners', label: 'Corners', max: 200 },
]
export const GLASSES: Record<string, Glass> = {
  Standard: STANDARD,
  Clear: { frost: 8, tint: 24, refraction: 88, saturation: 34, corners: 100 },
  Frosted: { frost: 90, tint: 66, refraction: 45, saturation: 56, corners: 100 },
  Vivid: { frost: 34, tint: 14, refraction: 78, saturation: 100, corners: 140 },
  Square: { frost: 58, tint: 62, refraction: 58, saturation: 50, corners: 0 },
}

const KEY = 'glass'
const CHANGED = 'neoteric-glass'
const same = (a: Glass, b: Glass) => KNOBS.every(({ key }) => a[key] === b[key])
export const nameOf = (glass: Glass) => Object.keys(GLASSES).find((name) => same(GLASSES[name], glass))

/** What was stored may be from an older version, or from somebody else's hand. */
function read(text: string | null): Glass {
  try {
    const saved = JSON.parse(text ?? '{}')
    return Object.fromEntries(KNOBS.map(({ key, max }) => [key, Number.isFinite(saved?.[key]) ? Math.min(max, Math.max(0, saved[key])) : STANDARD[key]])) as Glass
  } catch {
    return STANDARD
  }
}
function stored() {
  try {
    return read(localStorage.getItem(KEY))
  } catch {
    return now ?? STANDARD
  }
}

let now: Glass | undefined
const get = () => (now ??= stored())
const listeners = new Set<() => void>()
function take(next: Glass) {
  if (now && same(now, next)) return
  now = next
  listeners.forEach((tell) => tell())
}

export function setGlass(next: Glass) {
  take(next)
  try {
    // This also tells the previews: they are frames of the same site.
    if (same(next, STANDARD)) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage is blocked: `tellGlass` still reaches the preview on the page.
  }
}
/** Tells a frame at once. News through the storage comes late in some browsers while a slider moves. */
export const tellGlass = (frame: Window | null | undefined, glass: Glass) => frame?.dispatchEvent(new CustomEvent(CHANGED, { detail: glass }))

function listen(changed: () => void) {
  // The stored value and not the one in the event, which may be older than what the frame was told since.
  const onStorage = (e: StorageEvent) => (e.key === KEY || e.key === null) && take(stored())
  const onTold = (e: Event) => take((e as CustomEvent<Glass>).detail)
  listeners.add(changed)
  addEventListener('storage', onStorage)
  addEventListener(CHANGED, onTold)
  return () => {
    listeners.delete(changed)
    removeEventListener('storage', onStorage)
    removeEventListener(CHANGED, onTold)
  }
}
export const useGlass = () => useSyncExternalStore(listen, get, () => STANDARD)

/** The scene to copy: only what differs from the standard glass. */
export function sceneCode(glass: Glass, appearance: 'dark' | 'light', part: string) {
  const look = KNOBS.some(({ key }) => key !== 'corners' && glass[key] !== STANDARD[key])
  const props = [
    'paint={paint}',
    `appearance="${appearance}"`,
    look && `look={{ frost: ${glass.frost}, tint: ${glass.tint}, refraction: ${glass.refraction}, saturation: ${glass.saturation} }}`,
    glass.corners !== 100 && `corners={${glass.corners / 100}}`,
  ].filter(Boolean)
  return `<GlassScene\n${props.map((p) => `  ${p}\n`).join('')}>\n  <${part} />\n</GlassScene>`
}
