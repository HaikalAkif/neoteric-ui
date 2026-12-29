import { useState } from 'react'

import { GlassContext } from '@/components/neoteric/glass-context'
import { GlassPane } from '@/components/neoteric/glass-pane'

export default function ContextDemo() {
  const [last, setLast] = useState('Right click here, or press for long')
  return (
    <GlassContext
      label="Photo of Juara"
      style={{ width: 'min(420px, 100%)' }}
      items={[
        { id: 'open', label: 'Open', hint: '↵', onSelect: () => setLast('Opened') },
        { id: 'copy', label: 'Copy', hint: '⌘C', onSelect: () => setLast('Copied') },
        { id: 'share', label: 'Share with a friend', onSelect: () => setLast('Shared') },
        { id: 'delete', label: 'Delete', line: true, onSelect: () => setLast('Deleted') },
      ]}
    >
      <GlassPane radius={26} style={{ display: 'grid', placeItems: 'center', minHeight: 260, padding: 24, textAlign: 'center' }}>
        <p style={{ fontWeight: 600 }}>{last}</p>
      </GlassPane>
    </GlassContext>
  )
}
