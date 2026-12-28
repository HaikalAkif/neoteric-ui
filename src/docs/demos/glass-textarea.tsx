import { useState } from 'react'

import { GlassTextarea } from '@/components/neoteric/glass-textarea'

export default function TextareaDemo() {
  const [note, setNote] = useState('Boat at nine, so breakfast at the pier.')
  return (
    <div style={{ width: 'min(360px, 100%)' }}>
      <GlassTextarea label="Note for the album" hint="Everyone in the album can read it." maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
    </div>
  )
}
