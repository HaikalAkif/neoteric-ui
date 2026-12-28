import { useState } from 'react'

import { GlassDock } from '@/components/neoteric/glass-dock'

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
const PLACES = [
  { id: 'files', label: 'Files', icon: icon('M4 7v11h16V8h-9L9 6H4z') },
  { id: 'photos', label: 'Photos', icon: icon('M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5') },
  { id: 'music', label: 'Music', icon: icon('M9 17V6l10-2v11M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z') },
]

export default function DockDemo() {
  const [place, setPlace] = useState('photos')
  return <GlassDock label="Places" items={PLACES.map((p) => ({ ...p, active: p.id === place, onPress: () => setPlace(p.id) }))} />
}
