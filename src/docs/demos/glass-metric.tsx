import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassMetric } from '@/components/neoteric/glass-metric'

const weeks = [
  { value: 48210, change: 0.124, trend: [31, 34, 33, 38, 36, 41, 44, 48] },
  { value: 51940, change: 0.077, trend: [34, 33, 38, 36, 41, 44, 48, 52] },
  { value: 47385, change: -0.088, trend: [33, 38, 36, 41, 44, 48, 52, 47] },
]

export default function MetricDemo() {
  const [at, setAt] = useState(0)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'center', width: 'min(300px, 100%)' }}>
      <GlassMetric label="Taken this week" {...weeks[at]} format={(v) => `RM ${v.toLocaleString('en')}`} since="than last week" />
      <GlassButton onClick={() => setAt((at + 1) % weeks.length)}>Next week</GlassButton>
    </div>
  )
}
