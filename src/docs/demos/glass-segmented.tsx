import { useState } from 'react'

import { GlassSegmented } from '@/components/neoteric/glass-segmented'

export default function SegmentedDemo() {
  const [size, setSize] = useState('week')
  return (
    <GlassSegmented
      label="Calendar view"
      value={size}
      onChange={setSize}
      options={[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
      ]}
    />
  )
}
