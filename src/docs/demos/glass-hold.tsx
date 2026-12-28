import { useState } from 'react'

import { GlassHold } from '@/components/neoteric/glass-hold'
import { GlassPane } from '@/components/neoteric/glass-pane'

export default function HoldDemo() {
  const [photos, setPhotos] = useState(248)
  return (
    <>
      <GlassHold danger done="Deleted" onHold={() => setPhotos((n) => n - 1)}>
        Hold to delete
      </GlassHold>
      <GlassPane radius={24} style={{ width: 'min(320px, 100%)', padding: 24 }}>
        <strong>Album of the trip</strong>
        <p>{photos} photos, in full size</p>
        <GlassHold seconds={0.8} done="Sent" onHold={() => {}}>
          Hold to send
        </GlassHold>
      </GlassPane>
    </>
  )
}
