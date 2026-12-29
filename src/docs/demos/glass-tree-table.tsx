import { GlassTreeTable } from '@/components/neoteric/glass-tree-table'

type Cost = { id: string; name: string; price: number; nights?: number; items?: Cost[] }

const costs: Cost[] = [
  {
    id: 'stay',
    name: 'Places to stay',
    price: 1255,
    items: [
      { id: 'hut', name: 'Beach hut', price: 840, nights: 3 },
      { id: 'tree', name: 'Tree house', price: 415, nights: 1 },
    ],
  },
  {
    id: 'way',
    name: 'Getting there',
    price: 410,
    items: [
      { id: 'bus', name: 'Bus', price: 90 },
      {
        id: 'boats',
        name: 'Boats',
        price: 320,
        items: [
          { id: 'ferry', name: 'Ferry', price: 140 },
          { id: 'taxi', name: 'Sea taxi', price: 180 },
        ],
      },
    ],
  },
  { id: 'food', name: 'Food', price: 600 },
]

export default function TreeTableDemo() {
  return (
    <GlassTreeTable
      label="What it costs"
      rows={costs}
      columns={[
        { key: 'name', title: 'For' },
        { key: 'nights', title: 'Nights', align: 'end' },
        { key: 'price', title: 'Price', align: 'end', show: (cost) => `RM ${cost.price.toLocaleString('en')}` },
      ]}
      open={['stay']}
      style={{ maxWidth: 480 }}
    />
  )
}
