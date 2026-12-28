import { useState } from 'react'

import { GlassAlert } from '@/components/neoteric/glass-alert'
import { GlassButton } from '@/components/neoteric/glass-button'

export default function AlertDemo() {
  const [shown, setShown] = useState(true)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12, width: 'min(400px, 100%)' }}>
      {shown ? (
        <GlassAlert kind="warning" title="Your storage is almost full" action={{ label: 'See the plans', onPress: () => setShown(false) }} onClose={() => setShown(false)} style={{ width: '100%' }}>
          New photos stop backing up in about 9 days.
        </GlassAlert>
      ) : (
        <GlassButton onClick={() => setShown(true)}>Show the warning</GlassButton>
      )}
      <GlassAlert kind="success" title="The album is shared with 4 people" style={{ width: '100%' }} />
    </div>
  )
}
