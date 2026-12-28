import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'

export default function ButtonDemo() {
  const [saved, setSaved] = useState(false)
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
      <GlassButton onClick={() => setSaved(!saved)}>{saved ? 'Saved' : 'Save the photo'}</GlassButton>
      <GlassButton appearance="light">Share</GlassButton>
      <GlassButton disabled>Print</GlassButton>
    </div>
  )
}
