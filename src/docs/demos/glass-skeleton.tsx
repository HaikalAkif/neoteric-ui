import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassSkeleton } from '@/components/neoteric/glass-skeleton'

export default function SkeletonDemo() {
  const [busy, setBusy] = useState(true)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'center', width: 'min(360px, 100%)' }}>
      <GlassPane radius={26} style={{ width: '100%', minHeight: 132, padding: 24 }}>
        <GlassSkeleton busy={busy} round lines={3}>
          <strong style={{ fontSize: 18 }}>Your boat is on time</strong>
          <p>It leaves Mersing at 10:30 and stops at Salang first. Be there half an hour before.</p>
        </GlassSkeleton>
      </GlassPane>
      <GlassButton onClick={() => setBusy(!busy)}>{busy ? 'It has arrived' : 'Load again'}</GlassButton>
    </div>
  )
}
