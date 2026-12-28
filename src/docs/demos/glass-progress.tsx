import { useEffect, useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassProgress } from '@/components/neoteric/glass-progress'

export default function ProgressDemo() {
  const [done, setDone] = useState(62)
  useEffect(() => {
    const timer = setInterval(() => setDone((d) => (d >= 214 ? 0 : d + 4)), 400)
    return () => clearInterval(timer)
  }, [])
  return (
    <GlassPane radius={24} style={{ display: 'flex', alignItems: 'center', gap: 24, width: 'min(400px, 100%)', padding: 24 }}>
      <div style={{ flex: 1, display: 'grid', gap: 24 }}>
        <GlassProgress label="Uploading" value={done} max={214} format={(v, m) => `${Math.min(v, m)} of ${m}`} />
        <GlassProgress label="Looking for faces" />
      </div>
      <GlassProgress label="Storage" value={71} shape="ring" />
    </GlassPane>
  )
}
