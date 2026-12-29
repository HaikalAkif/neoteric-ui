import { useState } from 'react'

import { GlassReactions } from '@/components/neoteric/glass-reactions'

export default function ReactionsDemo() {
  const [mine, setMine] = useState(['wave'])
  return (
    <GlassReactions
      label="Reactions to the photo"
      value={mine}
      onChange={setMine}
      options={[
        { id: 'love', label: 'Love it', sign: '🧡', count: 23 },
        { id: 'wave', label: 'Great water', sign: '🌊', count: 9 },
        { id: 'turtle', label: 'I saw one too', sign: '🐢', count: 4 },
      ]}
    />
  )
}
