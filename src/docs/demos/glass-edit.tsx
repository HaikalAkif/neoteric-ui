import { useState } from 'react'

import { GlassEdit } from '@/components/neoteric/glass-edit'
import { GlassPane } from '@/components/neoteric/glass-pane'

export default function EditDemo() {
  const [name, setName] = useState('Five days on Tioman')
  const [note, setNote] = useState('')
  return (
    <GlassPane radius={26} style={{ width: 'min(400px, 100%)', padding: 24 }}>
      <h2 style={{ margin: '0 0 10px', fontSize: 24, fontWeight: 650 }}>
        <GlassEdit label="Name of the trip" value={name} onChange={setName} maxLength={60} />
      </h2>
      <GlassEdit label="Note" value={note} onChange={setNote} placeholder="Add a note" empty />
    </GlassPane>
  )
}
