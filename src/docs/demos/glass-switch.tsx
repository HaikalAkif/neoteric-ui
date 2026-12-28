import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassSwitch } from '@/components/neoteric/glass-switch'

export default function SwitchDemo() {
  const [wifi, setWifi] = useState(true)
  const [plane, setPlane] = useState(false)
  return (
    <GlassPane radius={24} style={{ width: 'min(320px, 100%)', padding: '12px 24px' }}>
      <GlassSwitch label="Aeroplane mode" checked={plane} onChange={setPlane} />
      <GlassSwitch label="Wi-Fi" checked={wifi && !plane} disabled={plane} onChange={setWifi} />
    </GlassPane>
  )
}
