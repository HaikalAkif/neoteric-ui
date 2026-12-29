import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassDrawer } from '@/components/neoteric/glass-drawer'
import { GlassSwitch } from '@/components/neoteric/glass-switch'

export default function DrawerDemo() {
  const [side, setSide] = useState<'right' | 'bottom'>('right')
  const [open, setOpen] = useState(false)
  const [raw, setRaw] = useState(false)
  const show = (from: typeof side) => {
    setSide(from)
    setOpen(true)
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
      <GlassButton onClick={() => show('right')}>From the right</GlassButton>
      <GlassButton onClick={() => show('bottom')}>From below</GlassButton>
      <GlassDrawer open={open} onClose={() => setOpen(false)} title="Camera" side={side}>
        <p>Changes count from the next photo on.</p>
        <GlassSwitch label="Keep the raw file" checked={raw} onChange={setRaw} />
        <GlassButton tone="strong" onClick={() => setOpen(false)}>Done</GlassButton>
      </GlassDrawer>
    </div>
  )
}
