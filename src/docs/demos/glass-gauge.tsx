import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassGauge } from '@/components/neoteric/glass-gauge'

export default function GaugeDemo() {
  const [wind, setWind] = useState(14)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'center' }}>
      <GlassGauge
        label="Wind at the jetty"
        value={wind}
        max={40}
        format={(v) => `${v} kn`}
        zones={[
          { to: 16, label: 'Boats go', tone: 'good' },
          { to: 27, label: 'Rough', tone: 'warning' },
          { to: 40, label: 'No boats', tone: 'critical' },
        ]}
      />
      <GlassButton onClick={() => setWind([14, 23, 34][([14, 23, 34].indexOf(wind) + 1) % 3])}>Later that day</GlassButton>
    </div>
  )
}
