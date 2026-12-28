import { useState } from 'react'

import { GlassDock } from '@/components/neoteric/glass-dock'
import { GlassWindow } from '@/components/neoteric/glass-window'

export default function WindowDemo() {
  const [open, setOpen] = useState(true)
  const [quiet, setQuiet] = useState(false)
  return (
    <>
      <GlassWindow title="Focus" open={open} onClose={() => setOpen(false)} style={{ width: 300 }}>
        <label className="glass-switch">
          <span>Silence messages</span>
          <input type="checkbox" role="switch" checked={quiet} onChange={(e) => setQuiet(e.target.checked)} />
        </label>
        {quiet && <p>Only calls from your favourites get through.</p>}
        <button type="button" className="glass-button" onClick={() => setOpen(false)}>
          Done
        </button>
      </GlassWindow>
      <GlassDock label="Windows" items={[{ id: 'focus', label: 'Focus', icon: null, active: open, onPress: () => setOpen(!open) }]} />
    </>
  )
}
