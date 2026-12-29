import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassDialog } from '@/components/neoteric/glass-dialog'

export default function DialogDemo() {
  const [open, setOpen] = useState(false)
  const [kept, setKept] = useState(true)
  return (
    <>
      <GlassButton onClick={() => (kept ? setOpen(true) : setKept(true))}>{kept ? 'Delete the album' : 'Bring the album back'}</GlassButton>
      <GlassDialog open={open} onClose={() => setOpen(false)} title="Delete “Langkawi 2026”?" description="Its 214 photos stay in your library.">
        <GlassButton onClick={() => setOpen(false)}>Keep it</GlassButton>
        <GlassButton
          tone="danger"
          onClick={() => {
            setKept(false)
            setOpen(false)
          }}
        >
          Delete
        </GlassButton>
      </GlassDialog>
    </>
  )
}
