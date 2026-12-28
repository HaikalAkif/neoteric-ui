import { useState } from 'react'

import { GlassCheckbox } from '@/components/neoteric/glass-checkbox'
import { GlassPane } from '@/components/neoteric/glass-pane'

const kinds = ['Photos', 'Videos', 'Places']

export default function CheckboxDemo() {
  const [on, setOn] = useState(['Photos'])
  return (
    <GlassPane radius={24} style={{ width: 'min(320px, 100%)', padding: '12px 24px' }}>
      <GlassCheckbox label="Back up everything" detail="Only on Wi-Fi" checked={on.length === kinds.length} mixed={on.length > 0 && on.length < kinds.length} onChange={(all) => setOn(all ? kinds : [])} />
      {kinds.map((kind) => (
        <GlassCheckbox key={kind} label={kind} checked={on.includes(kind)} onChange={(add) => setOn(add ? [...on, kind] : on.filter((k) => k !== kind))} />
      ))}
    </GlassPane>
  )
}
