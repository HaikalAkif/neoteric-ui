import { useState } from 'react'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassRadio } from '@/components/neoteric/glass-radio'

export default function RadioDemo() {
  const [when, setWhen] = useState<string | null>('evening')
  return (
    <GlassPane radius={24} style={{ width: 'min(320px, 100%)', padding: 24 }}>
      <GlassRadio
        label="Send the summary"
        value={when}
        onChange={setWhen}
        options={[
          { value: 'morning', label: 'In the morning', detail: 'At 8:00' },
          { value: 'evening', label: 'In the evening', detail: 'At 18:00' },
          { value: 'never', label: 'Never' },
        ]}
      />
    </GlassPane>
  )
}
