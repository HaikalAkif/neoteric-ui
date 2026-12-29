import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassDock } from '@/components/neoteric/glass-dock'
import { GlassSwitch } from '@/components/neoteric/glass-switch'
import { GlassWindow } from '@/components/neoteric/glass-window'

export default function WindowDemo() {
  const [open, setOpen] = useState(true)
  const [quiet, setQuiet] = useState(false)
  return (
    <>
      <GlassWindow title="Focus" open={open} onClose={() => setOpen(false)} style={{ width: 300 }}>
        <GlassSwitch label="Silence messages" checked={quiet} onChange={setQuiet} />
        {quiet && <p>Only calls from your favourites get through.</p>}
        <GlassButton tone="strong" onClick={() => setOpen(false)}>
          Done
        </GlassButton>
      </GlassWindow>
      <GlassDock label="Windows" items={[{ id: 'focus', label: 'Focus', icon: null, active: open, onPress: () => setOpen(!open) }]} />
    </>
  )
}
