import { useState } from 'react'

import { GlassHistogram } from '@/components/neoteric/glass-histogram'
import { GlassPane } from '@/components/neoteric/glass-pane'

// Prices of 180 rooms: many cheap ones, and a few that are not.
const prices = Array.from({ length: 180 }, (_, i) => Math.round(60 + 520 * ((i * 0.618) % 1) ** 2.200 + 40 * Math.sin(i)))

export default function HistogramDemo() {
  const [price, setPrice] = useState<[number, number]>([100, 320])
  return (
    <GlassPane radius={26} style={{ width: 'min(380px, 100%)', padding: 24 }}>
      <GlassHistogram label="Price for a night" values={prices} min={0} max={620} step={10} value={price} onChange={setPrice} format={(v) => `RM ${v}`} count={(n) => `${n} of ${prices.length} rooms`} />
    </GlassPane>
  )
}
