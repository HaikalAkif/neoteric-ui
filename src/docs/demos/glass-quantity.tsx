import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassQuantity } from '@/components/neoteric/glass-quantity'

export default function QuantityDemo() {
  const [masks, setMasks] = useState(0)
  const [fins, setFins] = useState(2)
  const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 64 }
  return (
    <GlassPane radius={26} style={{ width: 'min(360px, 100%)', padding: '12px 20px' }}>
      <div style={row}>
        <strong>Mask and snorkel</strong>
        <GlassQuantity label="Add" name="masks" value={masks} onChange={setMasks} max={9} />
      </div>
      <div style={row}>
        <strong>Fins</strong>
        <GlassQuantity label="Add" name="fins" value={fins} onChange={setFins} max={9} />
      </div>
    </GlassPane>
  )
}
