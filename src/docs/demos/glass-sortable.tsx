import { useState } from 'react'

import { GlassSortable } from '@/components/neoteric/glass-sortable'

export default function SortableDemo() {
  const [stops, setStops] = useState([
    { id: 'kl', title: 'Kuala Lumpur', detail: 'Leave at 7:00' },
    { id: 'melaka', title: 'Melaka', detail: 'Lunch by the river' },
    { id: 'jb', title: 'Johor Bahru' },
    { id: 'mersing', title: 'Mersing', detail: 'Ferry at 16:30' },
  ])
  return <GlassSortable label="Stops on the way" items={stops} onChange={setStops} />
}
