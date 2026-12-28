import { useState } from 'react'

import { GlassSidebar } from '@/components/neoteric/glass-sidebar'

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
const groups = [
  {
    items: [
      { id: 'photos', label: 'Photos', icon: icon('M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4'), hint: '214' },
      { id: 'saved', label: 'Saved', icon: icon('M5 3h10v14l-5-4-5 4z') },
    ],
  },
  {
    title: 'Albums',
    items: [
      { id: 'langkawi', label: 'Langkawi', icon: icon('M3 6h5l2 2h7v8H3z'), hint: '96' },
      { id: 'family', label: 'Family', icon: icon('M3 6h5l2 2h7v8H3z'), hint: '58' },
    ],
  },
]

export default function SidebarDemo() {
  const [place, setPlace] = useState('photos')
  const [folded, setFolded] = useState(false)
  return <GlassSidebar label="Library" groups={groups} active={place} onSelect={setPlace} collapsed={folded} onCollapse={setFolded} />
}
