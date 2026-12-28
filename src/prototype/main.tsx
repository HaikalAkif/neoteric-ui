import '@fontsource-variable/hanken-grotesk'
import { StrictMode, useCallback, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from 'react'
import { createRoot } from 'react-dom/client'

import type { Reading } from '../components/neoteric/engine/contrast'
import { DEFAULT_LOOK, type Appearance, type Look } from '../components/neoteric/engine/look'
import { schedule, stats, type Paint } from '../components/neoteric/engine/renderer'
import { GlassPane, type GlassPaneProps } from '../components/neoteric/glass-pane'
import { GlassScene } from '../components/neoteric/glass-scene'
import '../components/neoteric/glass.css'
import './prototype.css'
import { useDrag } from '../components/neoteric/use-drag'
import { folds, photo, ribbons, testCard } from './wallpapers'

const KNOBS: { key: keyof Look; label: string }[] = [
  { key: 'frost', label: 'Frost' },
  { key: 'tint', label: 'Tint' },
  { key: 'refraction', label: 'Refraction' },
  { key: 'saturation', label: 'Saturation' },
]

function MovablePane({ title, children, ...props }: Omit<GlassPaneProps, 'title'> & { title: string }) {
  const { element, pane, handle } = useDrag(schedule)
  return (
    <div ref={element as RefObject<HTMLDivElement>} className={`movable ${props.className ?? ''}`} {...pane}>
      <GlassPane {...props} className="panel" role="region" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button type="button" className="grip" data-grip="" aria-label={`Move ${title.toLowerCase()} with the arrow keys`} {...handle}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
              {[3, 8, 13].flatMap((x) => [5.5, 10.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.25" />))}
            </svg>
          </button>
        </header>
        {children}
      </GlassPane>
    </div>
  )
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (value: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="choice">
      <span className="name">{label}</span>
      {options.map(([id, text]) => (
        <label key={id}>
          <input type="radio" name={label} checked={value === id} onChange={() => onChange(id)} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  )
}

function Prototype() {
  const [wallpapers, setWallpapers] = useState<{ id: string; name: string; note: string; paint: Paint }[]>([
    { id: 'folds', name: 'Folds', note: 'Dark', paint: folds },
    { id: 'ribbons', name: 'Ribbons', note: 'Colourful', paint: ribbons },
    { id: 'card', name: 'Test card', note: 'Bright', paint: testCard },
  ])
  const [wallpaper, setWallpaper] = useState('folds')
  const [row, setRow] = useState<HTMLElement | null>(null)
  const [look, setLook] = useState(DEFAULT_LOOK)
  const [appearance, setAppearance] = useState<Appearance>('dark')
  const [renderer, setRenderer] = useState<'glass' | 'plain'>('glass')
  const [readable, setReadable] = useState(true)
  const [status, setStatus] = useState('')
  const contrast = useRef<HTMLOutputElement>(null)

  // Written straight into the page: it changes on every frame of a drag.
  const showReading = useCallback((reading: Reading) => {
    if (contrast.current) contrast.current.textContent = `${reading.contrast.toFixed(1)} : 1`
  }, [])

  async function openImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const paint = photo(await createImageBitmap(file))
      setWallpapers((all) => [...all.filter((w) => w.id !== 'own'), { id: 'own', name: 'Your image', note: 'Stays on this device', paint }])
      setWallpaper('own')
      setStatus('')
    } catch {
      setStatus('That file could not be opened as an image. Try a JPG, PNG or WebP.')
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(look, null, 2))
      setStatus('Settings copied.')
    } catch {
      setStatus('The browser blocked copying.')
    }
  }

  const glass = { look, appearance, readable, plain: renderer === 'plain' }
  const { paint } = wallpapers.find((w) => w.id === wallpaper)!

  return (
    <GlassScene paint={paint} className="stage">
      <h1 className="visually-hidden">Neoteric UI glass prototype</h1>

      <MovablePane {...glass} title="Wallpaper" className="wallpaper-pane" radius={22} lensOn={row} lensRadius={12} onReading={showReading}>
        <fieldset className="rows">
          <legend className="visually-hidden">Wallpaper</legend>
          {wallpapers.map((w) => (
            <label key={w.id} ref={w.id === wallpaper ? setRow : undefined} data-lens-on={w.id === wallpaper ? '' : undefined}>
              <input type="radio" name="wallpaper" checked={w.id === wallpaper} onChange={() => setWallpaper(w.id)} />
              <span>{w.name}</span>
              <small>{w.note}</small>
            </label>
          ))}
        </fieldset>
        <label className="button">
          <input type="file" accept="image/*" className="visually-hidden" onChange={openImage} />
          Use your own image
        </label>
      </MovablePane>

      <MovablePane {...glass} title="Glass" className="glass-pane-settings" radius={22}>
        {KNOBS.map(({ key, label }) => (
          <label key={key} className="knob">
            <span>{label}</span>
            <output>{look[key]}</output>
            <input
              type="range"
              min={0}
              max={100}
              value={look[key]}
              style={{ '--at': look[key] / 100 } as React.CSSProperties}
              onChange={(e) => setLook({ ...look, [key]: Number(e.target.value) })}
            />
          </label>
        ))}
        <Choice label="Theme" value={appearance} onChange={setAppearance} options={[['dark', 'Dark'], ['light', 'Light']]} />
        <Choice label="Drawn with" value={renderer} onChange={setRenderer} options={[['glass', 'WebGL'], ['plain', 'CSS only']]} />
        <label className="check">
          <input type="checkbox" checked={readable} onChange={(e) => setReadable(e.target.checked)} />
          <span>Keep text readable</span>
        </label>
        {renderer === 'glass' && (
          <p className="reading">
            <span>Lowest contrast, wallpaper pane</span> <output ref={contrast} />
          </p>
        )}
        <div className="actions">
          <Action onClick={copy}>Copy settings</Action>
          <Action onClick={() => setLook(DEFAULT_LOOK)}>Reset sliders</Action>
        </div>
        <p role="status" className="status">
          {status}
        </p>
      </MovablePane>
    </GlassScene>
  )
}

const Action = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" className="button" onClick={onClick}>
    {children}
  </button>
)

if (import.meta.env.DEV) Object.assign(window, { glassStats: stats })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Prototype />
  </StrictMode>,
)
