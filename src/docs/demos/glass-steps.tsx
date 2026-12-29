import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassSteps } from '@/components/neoteric/glass-steps'

const steps = [
  { id: 'dates', label: 'Dates', detail: 'When do you come, and for how long?' },
  { id: 'room', label: 'Room', detail: 'By the water, or up in the trees.' },
  { id: 'guests', label: 'Guests', detail: 'Who sleeps where.' },
  { id: 'pay', label: 'Payment', detail: 'Nothing is charged before you arrive.' },
]

export default function StepsDemo() {
  const [at, setAt] = useState(1)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'center', width: 'min(560px, 100%)' }}>
      <GlassSteps label="Your booking" steps={steps} at={at} onGo={setAt} />
      <GlassButton onClick={() => setAt((at + 1) % (steps.length + 1))}>{at < steps.length - 1 ? 'Next' : at < steps.length ? 'Finish' : 'Start again'}</GlassButton>
    </div>
  )
}
