import { useState } from 'react'

import { GlassTree } from '@/components/neoteric/glass-tree'

const files = [
  {
    id: 'trips',
    label: 'Trips',
    items: [
      { id: 'tioman', label: 'Tioman', items: [{ id: 'map', label: 'Map.svg' }, { id: 'costs', label: 'Costs.csv' }] },
      { id: 'penang', label: 'Penang', items: [{ id: 'food', label: 'Food list.md' }] },
    ],
  },
  { id: 'photos', label: 'Photos', items: [] },
  { id: 'readme', label: 'Read me.md' },
]

export default function TreeDemo() {
  const [selected, setSelected] = useState<string | null>('map')
  return <GlassTree label="Files" items={files} selected={selected} onSelect={setSelected} open={['trips', 'tioman']} />
}
