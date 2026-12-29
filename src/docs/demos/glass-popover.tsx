import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassPopover } from '@/components/neoteric/glass-popover'
import { GlassSlider } from '@/components/neoteric/glass-slider'
import { GlassSwitch } from '@/components/neoteric/glass-switch'

export default function PopoverDemo() {
  const [size, setSize] = useState(16)
  const [serif, setSerif] = useState(false)
  return (
    <GlassPopover label="Reading" title="Reading">
      {(close) => (
        <>
          <GlassSlider label="Text size" value={size} onChange={setSize} min={12} max={24} format={(v) => `${v} px`} />
          <GlassSwitch label="Serif letters" checked={serif} onChange={setSerif} />
          <GlassButton tone="strong" onClick={close}>
            Done
          </GlassButton>
        </>
      )}
    </GlassPopover>
  )
}
