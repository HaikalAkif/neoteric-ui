import { useState } from 'react'

import { GlassColor } from '@/components/neoteric/glass-color'

export default function ColorDemo() {
  const [color, setColor] = useState('#e07a45')
  return <GlassColor label="Accent" value={color} onChange={setColor} swatches={['#e07a45', '#b5402c', '#1a6272', '#0f2f3d', '#f0b98a', '#5a1a26']} />
}
