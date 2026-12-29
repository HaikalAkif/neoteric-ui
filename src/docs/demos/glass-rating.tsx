import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassRating } from '@/components/neoteric/glass-rating'

export default function RatingDemo() {
  const [stars, setStars] = useState(4)
  return (
    <GlassPane radius={26} style={{ width: 'min(400px, 100%)', padding: '20px 24px' }}>
      <GlassRating label="How was the boat?" value={stars} onChange={setStars} words={['Never again', 'Rough', 'Fine', 'Good', 'Wonderful']} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
        <GlassRating label="All guests" value={4.6} />
        <span>4.6 from 218 guests</span>
      </div>
    </GlassPane>
  )
}
