import { useState } from 'react'

import { GlassOptions } from '@/components/neoteric/glass-options'

export default function OptionsDemo() {
  const [boat, setBoat] = useState<string | null>('ferry')
  return (
    <GlassOptions
      label="How to get there"
      value={boat}
      onChange={setBoat}
      style={{ maxWidth: 560 }}
      options={[
        { value: 'ferry', label: 'Ferry', detail: 'Two hours from Mersing, with room for a bike.', end: 'RM 35' },
        { value: 'speed', label: 'Speedboat', detail: 'Under an hour, straight to your beach.', end: 'RM 90' },
        { value: 'plane', label: 'Plane', detail: 'Only on Fridays and Sundays.', end: 'RM 280' },
        { value: 'swim', label: 'Swim', detail: 'Not this season.', disabled: true },
      ]}
    />
  )
}
