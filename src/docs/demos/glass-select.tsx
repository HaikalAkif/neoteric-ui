import { useState } from 'react'

import { GlassSelect } from '@/components/neoteric/glass-select'

const sizes = [
  { value: 'small', label: 'Small, 1200 px' },
  { value: 'medium', label: 'Medium, 2400 px' },
  { value: 'full', label: 'Full size' },
  { value: 'raw', label: 'Raw file', disabled: true },
]

export default function SelectDemo() {
  const [size, setSize] = useState<string | null>('medium')
  return (
    <div style={{ width: 'min(300px, 100%)' }}>
      <GlassSelect label="Export size" options={sizes} value={size} onChange={setSize} />
    </div>
  )
}
