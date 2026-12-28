import { useState } from 'react'

import { GlassDial } from '@/components/neoteric/glass-dial'

export default function DialDemo() {
  const [heat, setHeat] = useState(24)
  return <GlassDial label="Bedroom" value={heat} onChange={setHeat} min={16} max={30} step={0.5} format={(v) => `${v.toFixed(1)}°`} size={208} />
}
