import { useState } from 'react'

import { GlassTable } from '@/components/neoteric/glass-table'

const rooms = [
  { id: 'a', name: 'Beach hut', nights: 3, price: 280 },
  { id: 'b', name: 'Tree house', nights: 2, price: 415 },
  { id: 'c', name: 'Dorm bed', nights: 5, price: 65 },
  { id: 'd', name: 'Boat cabin', nights: 1, price: 190 },
]

export default function TableDemo() {
  const [selected, setSelected] = useState(['a'])
  return (
    <GlassTable
      label="Places to stay"
      rows={rooms}
      columns={[
        { key: 'name', title: 'Name' },
        { key: 'nights', title: 'Nights', align: 'end' },
        { key: 'price', title: 'A night', align: 'end', show: (room) => `RM ${room.price}` },
      ]}
      sort={{ key: 'price' }}
      selected={selected}
      onSelect={setSelected}
      style={{ maxWidth: 480 }}
    />
  )
}
