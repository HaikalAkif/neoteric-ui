import { useState } from 'react'

import { GlassControls } from '@/components/neoteric/glass-controls'

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export default function ControlsDemo() {
  const [on, setOn] = useState<Record<string, boolean>>({ wifi: true, sound: true })
  const [light, setLight] = useState(70)
  const [volume, setVolume] = useState(35)
  const toggle = (id: string, label: string, d: string, detail?: string) => ({ id, label, icon: icon(d), detail: on[id] ? detail : undefined, on: !!on[id], onChange: (is: boolean) => setOn({ ...on, [id]: is }) })
  return (
    <GlassControls
      label="Control centre"
      toggles={[
        toggle('wifi', 'Wi-Fi', 'M2.5 8a11 11 0 0 1 15 0M5.3 11a7 7 0 0 1 9.4 0M8 14a3 3 0 0 1 4 0M10 16.5v.01', 'Home'),
        toggle('sound', 'Bluetooth', 'M6 6l8 8-4 3.5v-15L14 6l-8 8', 'Earbuds'),
        toggle('focus', 'Focus', 'M16.5 11.5A7 7 0 0 1 8.5 3.5a7 7 0 1 0 8 8'),
        toggle('torch', 'Torch', 'M6 3h8v3l-2 3v8H8V9L6 6zM10 11v1.5'),
      ]}
      levels={[
        { id: 'light', label: 'Brightness', icon: icon('M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M10 2v1M10 17v1M2 10h1M17 10h1M4.3 4.3l.7.7M15 15l.7.7M4.3 15.7l.7-.7M15 5l.7-.7'), value: light, onChange: setLight },
        { id: 'volume', label: 'Volume', icon: icon('M3 8v4h3l4 3.5v-11L6 8zM13 7.5a3.5 3.5 0 0 1 0 5M15.3 5a7 7 0 0 1 0 10'), value: volume, onChange: setVolume },
      ]}
    />
  )
}
