import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassSwitcher } from '@/components/neoteric/glass-switcher'

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
const apps = [
  { id: 'photos', label: 'Photos', icon: icon('M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4') },
  { id: 'files', label: 'Files', icon: icon('M3 5h5l2 2h7v9H3z') },
  { id: 'notes', label: 'Notes', icon: icon('M5 3h10v14H5zM8 7h4M8 10h4') },
  { id: 'music', label: 'Music', icon: icon('M8 14V5l8-2v9M8 14a2 2 0 1 1-4 0 2 2 0 0 1 4 0M16 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0') },
]

export default function SwitcherDemo() {
  const [open, setOpen] = useState(false)
  // The app used last comes first.
  const [recent, setRecent] = useState(apps)
  return (
    <>
      <GlassButton onClick={() => setOpen(true)}>Switch from {recent[0].label}</GlassButton>
      <GlassSwitcher label="Open apps" apps={recent} open={open} onClose={() => setOpen(false)} onSelect={(id) => setRecent([...recent].sort((a, b) => Number(b.id === id) - Number(a.id === id)))} />
    </>
  )
}
