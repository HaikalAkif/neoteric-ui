import { useState } from 'react'

import { GlassKanban } from '@/components/neoteric/glass-kanban'

const start = [
  {
    id: 'todo',
    title: 'To do',
    cards: [
      { id: 'boat', title: 'Book the boat', detail: 'Before Friday' },
      { id: 'tent', title: 'Borrow a tent' },
      { id: 'map', title: 'Save the map for offline use', detail: 'Pulau Tioman' },
    ],
  },
  {
    id: 'doing',
    title: 'Doing',
    cards: [
      { id: 'food', title: 'Plan the food', detail: 'Six people, three days' },
      { id: 'car', title: 'Find a second car' },
    ],
  },
  { id: 'done', title: 'Done', cards: [{ id: 'days', title: 'Agree on the days' }] },
]

export default function KanbanDemo() {
  const [columns, setColumns] = useState(start)
  return <GlassKanban label="The trip" columns={columns} onChange={setColumns} style={{ maxWidth: 760 }} />
}
