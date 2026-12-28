import { useState } from 'react'

import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassDateReel } from '@/components/neoteric/glass-date-reel'

export default function DateReelDemo() {
  const [when, setWhen] = useState(new Date(2027, 0, 31, 20, 30))
  return (
    <>
      <GlassDateReel label="Dinner" mode="both" minuteStep={5} min={new Date(2026, 0, 1)} max={new Date(2030, 11, 31, 23, 55)} value={when} onChange={setWhen} />
      <GlassBadge>{when.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}</GlassBadge>
    </>
  )
}
