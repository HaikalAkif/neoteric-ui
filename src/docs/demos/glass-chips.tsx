import { useState } from 'react'

import { GlassChips } from '@/components/neoteric/glass-chips'

const wants = ['Snorkelling', 'Turtles', 'Jungle walks', 'Quiet', 'Good coffee', 'Near the ferry'].map((label) => ({ value: label, label }))

export default function ChipsDemo() {
  const [value, setValue] = useState(['Turtles', 'Quiet'])
  return <GlassChips label="What you want there" options={wants} value={value} onChange={setValue} style={{ maxWidth: 420, justifyContent: 'center' }} />
}
