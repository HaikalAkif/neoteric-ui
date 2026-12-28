import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassRange } from '@/components/neoteric/glass-range'

export default function RangeDemo() {
  const [price, setPrice] = useState<[number, number]>([120, 340])
  const [leave, setLeave] = useState<[number, number]>([8, 14])
  return (
    <GlassPane radius={24} style={{ width: 'min(340px, 100%)', padding: 24 }}>
      <GlassRange label="Price a night" value={price} onChange={setPrice} min={50} max={500} step={10} gap={50} format={(v) => `RM ${v}`} names={['Lowest price', 'Highest price']} />
      <GlassRange label="Leave between" value={leave} onChange={setLeave} min={0} max={24} gap={1} format={(v) => `${v}:00`} names={['Earliest', 'Latest']} />
    </GlassPane>
  )
}
