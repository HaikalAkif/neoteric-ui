import { useState } from 'react'

import { GlassRuler } from '@/components/neoteric/glass-ruler'

export default function RulerDemo() {
  const [depth, setDepth] = useState(12)
  return <GlassRuler label="Depth of the dive" value={depth} onChange={setDepth} min={0} max={40} step={0.5} format={(v) => `${v.toFixed(1)} m`} />
}
