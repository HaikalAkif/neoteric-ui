import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassStepper } from '@/components/neoteric/glass-stepper'

export default function StepperDemo() {
  const [guests, setGuests] = useState(2)
  const [nights, setNights] = useState(3)
  return (
    <GlassPane radius={24} style={{ width: 'min(340px, 100%)', padding: '12px 24px' }}>
      <GlassStepper label="Guests" value={guests} onChange={setGuests} min={1} max={8} />
      <GlassStepper label="Nights" value={nights} onChange={setNights} min={1} max={30} />
    </GlassPane>
  )
}
