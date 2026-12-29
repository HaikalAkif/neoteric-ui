import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassRings } from '@/components/neoteric/glass-rings'

export default function RingsDemo() {
  const [laps, setLaps] = useState(26)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'center', width: 'min(460px, 100%)' }}>
      <GlassRings
        label="Today"
        rings={[
          { id: 'swim', label: 'Laps in the bay', value: laps, goal: 30 },
          { id: 'walk', label: 'Steps', value: 7200, goal: 10000 },
          { id: 'water', label: 'Glasses of water', value: 5, goal: 8 },
        ]}
      />
      <GlassButton onClick={() => setLaps(laps > 50 ? 10 : laps + 8)}>Swim 8 laps</GlassButton>
    </div>
  )
}
