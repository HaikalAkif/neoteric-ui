import { useState } from 'react'

import { GlassPicks } from '@/components/neoteric/glass-picks'

export default function PicksDemo() {
  const [chosen, setChosen] = useState(['reef', 'hike'])
  return (
    <div style={{ width: 'min(340px, 100%)' }}>
      <GlassPicks
        label="What you like"
        value={chosen}
        onChange={setChosen}
        options={[
          { value: 'reef', label: 'Reefs' },
          { value: 'hike', label: 'Walks in the forest' },
          { value: 'food', label: 'Eating by the sea' },
          { value: 'waves', label: 'Waves' },
          { value: 'quiet', label: 'Nothing at all' },
        ]}
      />
    </div>
  )
}
