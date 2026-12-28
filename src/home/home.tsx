import '@fontsource-variable/hanken-grotesk'
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { DEFAULT_LOOK, type Appearance, type Look } from '../components/neoteric/engine/look'
import { GlassCommand, type Command } from '../components/neoteric/glass-command'
import { GlassDock } from '../components/neoteric/glass-dock'
import { GlassPane } from '../components/neoteric/glass-pane'
import { GlassStage } from '../components/neoteric/glass-stage'
import { GlassWindow } from '../components/neoteric/glass-window'
import { RELEASED, REPO } from '../docs/content'
import './home.css'
import { Room } from './room'
import { isDay, nameOf } from './silk'
import { setSound } from './sound'

const LENS = { depth: 1.5, bezel: 0.5, maxBezel: 64, blur: 0, saturate: 1.15, brightness: 1.05, contrast: 1, tintAlpha: 0, zoom: 1.3, dispersion: 0.13, gloss: 1 }
const KNOBS: { key: keyof Look; label: string }[] = [
  { key: 'frost', label: 'Frost' },
  { key: 'tint', label: 'Tint' },
  { key: 'refraction', label: 'Refraction' },
  { key: 'saturation', label: 'Saturation' },
]
const HOURS = [
  { label: 'Dawn', hour: 6.5 },
  { label: 'Noon', hour: 12 },
  { label: 'Dusk', hour: 18.6 },
  { label: 'Night', hour: 23 },
]

const localHour = () => {
  const asked = Number(new URLSearchParams(location.search).get('hour') ?? NaN)
  const now = new Date()
  return asked >= 0 && asked < 24 ? asked : now.getHours() + now.getMinutes() / 60
}
const clock = (hour: number) => {
  const minutes = Math.round((hour * 60) / 5) * 5
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
const room = new Room(localHour())
if (import.meta.env.DEV) Object.assign(window, { room })

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
const ICONS = {
  light: <Icon><circle cx="12" cy="12" r="4" /><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></Icon>,
  glass: <Icon><path d="M4 8h9m5 0h2M4 16h2m5 0h9" /><circle cx="15.5" cy="8" r="2.5" /><circle cx="8.5" cy="16" r="2.5" /></Icon>,
  pause: <Icon><path d="M9 6v12m6-12v12" /></Icon>,
  play: <Icon><path d="M8 5.5v13l10-6.5z" /></Icon>,
  sound: <Icon><path d="M4 10v4h3l4 4V6l-4 4zM15 9.5a4 4 0 0 1 0 5M17.8 7a8 8 0 0 1 0 10" /></Icon>,
  silent: <Icon><path d="M4 10v4h3l4 4V6l-4 4zM16 10l4 4m0-4-4 4" /></Icon>,
  search: <Icon><circle cx="11" cy="11" r="6" /><path d="m15.5 15.5 4 4" /></Icon>,
}

function Range({ label, value, shown, onChange, className = '', ...rest }: { label: string; value: number; shown: string; onChange: (value: number) => void; className?: string; max?: number; step?: number }) {
  const max = rest.max ?? 100
  return (
    <label className={`glass-range ${className}`}>
      <span>{label}</span>
      <output>{shown}</output>
      <input type="range" min={0} max={max} step={rest.step ?? 1} value={value} aria-valuetext={shown} style={{ '--at': value / max } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

function GlassDisc({ appearance }: { appearance: Appearance }) {
  const hold = useCallback((el: HTMLButtonElement | null) => room.setDisc(el), [])
  const handlers = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      room.disc?.grab(e.clientX, e.clientY)
      room.stage?.wake()
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (!room.disc?.held) return
      if (e.buttons) room.disc.carry(e.clientX, e.clientY)
      else room.disc.release()
    },
    onLostPointerCapture: () => room.disc?.release(),
    onKeyDown(e: KeyboardEvent) {
      const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]
      if (!by) return
      e.preventDefault()
      room.disc?.push(by[0] * 700, by[1] * 700)
      room.stage?.wake()
    },
  }
  return (
    <button ref={hold} type="button" className="disc" aria-label="Glass disc. Throw it with the arrow keys." {...handlers}>
      <GlassPane radius={999} readable={false} optics={LENS} appearance={appearance} />
    </button>
  )
}

type View = 'light' | 'glass'

export default function Home() {
  const [hour, setHour] = useState(localHour)
  const [day, setDay] = useState(() => isDay(localHour()))
  const [passing, setPassing] = useState(false)
  const [look, setLook] = useState(DEFAULT_LOOK)
  const [view, setView] = useState<View>('light')
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [sound, setSoundOn] = useState(false)

  useEffect(() => {
    room.onHour = (h, d) => {
      setHour(h)
      setDay(d)
    }
  }, [])
  useEffect(() => room.setPlaying(playing), [playing])
  useEffect(() => setSound(sound), [sound])
  useEffect(() => room.setDim(searching), [searching])
  useEffect(() => {
    const keys = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return
      e.preventDefault()
      setSearching((on) => !on)
    }
    const shine = (e: globalThis.PointerEvent) => room.shine(e.clientX, e.clientY)
    addEventListener('keydown', keys)
    addEventListener('pointermove', shine)
    addEventListener('pointerdown', shine)
    return () => {
      removeEventListener('keydown', keys)
      removeEventListener('pointermove', shine)
      removeEventListener('pointerdown', shine)
    }
  }, [])

  const goTo = useCallback((to: number, pass = false) => {
    setPassing(pass)
    if (!pass) setHour(to)
    if (!room.stage) setDay(isDay(to))
    room.setHour(to, pass)
    if (pass) setPlaying(true)
  }, [])
  const show = useCallback((to: View) => {
    setView(to)
    setOpen(true)
  }, [])
  const toggle = (to: View) => (open && view === to ? setOpen(false) : show(to))

  const commands = useMemo<Command[]>(
    () => [
      { id: 'throw', label: 'Throw the disc', group: 'Play', run: () => room.throwDisc() },
      { id: 'wave', label: 'Send a wave through the silk', group: 'Play', words: 'ripple touch', run: () => room.touch(innerWidth / 2, innerHeight / 2, 1.4) },
      { id: 'pass', label: 'Watch a whole day pass', group: 'Light', words: 'time lapse', run: () => goTo(room.silk.hour, true) },
      ...HOURS.map(({ label, hour: to }) => ({ id: label, label: `Go to ${label.toLowerCase()}`, group: 'Light', hint: clock(to), words: 'time hour theme', run: () => goTo(to) })),
      { id: 'light', label: 'Open Light', group: 'Window', words: 'time hour', run: () => show('light') },
      { id: 'glass', label: 'Open Glass', group: 'Window', words: 'frost tint refraction saturation', run: () => show('glass') },
      { id: 'motion', label: playing ? 'Pause the motion' : 'Play the motion', group: 'Room', words: 'animation stop', run: () => setPlaying(!playing) },
      { id: 'sound', label: sound ? 'Turn sound off' : 'Turn sound on', group: 'Room', words: 'audio mute', run: () => setSoundOn(!sound) },
      { id: 'lab', label: 'Go to the glass lab', group: 'Page', words: 'prototype test wallpaper image', run: () => location.assign('/lab') },
      { id: 'docs', label: 'Read the docs', group: 'Page', words: 'install components help', run: () => location.assign('/docs') },
      ...(RELEASED ? [{ id: 'code', label: 'See the code on GitHub', group: 'Page', words: 'source repository', run: () => location.assign(REPO) }] : []),
    ],
    [goTo, show, playing, sound],
  )

  const glass = { look, appearance: (day ? 'light' : 'dark') as Appearance }
  return (
    <GlassStage
      className="home"
      backdrop={room.silk}
      onStage={(stage) => room.attach(stage)}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget || e.target instanceof HTMLCanvasElement) room.touch(e.clientX, e.clientY)
      }}
    >
      <main>
        <h1>
          Neoteric<span className="unseen"> UI: glass components for React</span>
        </h1>
        <GlassPane {...glass} radius={20} className="about" present={!searching} data-away={searching ? '' : undefined}>
          <strong>Neoteric UI</strong>
          <a href="/docs">Docs</a>
          <p>Glass components for React, in development. Throw the disc, or touch the silk.</p>
        </GlassPane>
        <GlassDisc appearance={glass.appearance} />
        <GlassWindow {...glass} title={view === 'light' ? 'Light' : 'Glass'} open={open && !searching} onClose={() => setOpen(false)}>
          {view === 'light' ? (
            <>
              <p className="clock">
                <span>{clock(hour)}</span> {nameOf(hour)}
              </p>
              <Range label="Time of day" className="day" value={hour} max={23.9} step={0.1} shown={clock(hour)} onChange={(to) => goTo(to)} />
              <label className="glass-switch">
                <span>Let the day pass</span>
                <input type="checkbox" role="switch" checked={passing} onChange={(e) => goTo(room.silk.hour, e.target.checked)} />
              </label>
              <button type="button" className="glass-button" onClick={() => goTo(localHour())}>
                Back to my time
              </button>
            </>
          ) : (
            <>
              {KNOBS.map(({ key, label }) => (
                <Range key={key} label={label} value={look[key]} shown={String(look[key])} onChange={(v) => setLook({ ...look, [key]: v })} />
              ))}
              <button type="button" className="glass-button" onClick={() => setLook(DEFAULT_LOOK)}>
                Reset the glass
              </button>
            </>
          )}
        </GlassWindow>
      </main>
      <GlassDock
        {...glass}
        className="dock"
        label="Room"
        items={[
          { id: 'light', label: 'Light', icon: ICONS.light, active: open && view === 'light', onPress: () => toggle('light') },
          { id: 'glass', label: 'Glass', icon: ICONS.glass, active: open && view === 'glass', onPress: () => toggle('glass') },
          { id: 'motion', label: playing ? 'Pause' : 'Play', icon: playing ? ICONS.pause : ICONS.play, onPress: () => setPlaying(!playing) },
          { id: 'sound', label: sound ? 'Sound on' : 'Sound off', icon: sound ? ICONS.sound : ICONS.silent, onPress: () => setSoundOn(!sound) },
          { id: 'search', label: 'Commands', icon: ICONS.search, hint: /Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K', onPress: () => setSearching(true) },
        ]}
      />
      <GlassCommand {...glass} open={searching} onClose={() => setSearching(false)} commands={commands} />
    </GlassStage>
  )
}
