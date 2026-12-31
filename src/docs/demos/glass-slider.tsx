import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassSlider } from '@/components/neoteric/glass-slider'

export default function SliderDemo() {
  const [volume, setVolume] = useState(40)
  const [warmth, setWarmth] = useState(3200)
  const [charge, setCharge] = useState(90)
  return (
    <GlassPane radius={24} style={{ width: 'min(340px, 100%)', padding: 24 }}>
      <GlassSlider label="Volume" value={volume} onChange={setVolume} format={(v) => `${v}%`} />
      <GlassSlider label="Warmth" value={warmth} onChange={setWarmth} min={2200} max={6500} step={100} format={(v) => `${v} K`} />
      <GlassSlider label="Charge limit" value={charge} onChange={setCharge} min={80} max={100} step={5} marks format={(v) => `${v}%`} />
    </GlassPane>
  )
}
