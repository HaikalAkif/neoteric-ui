import { useState } from 'react'

import { GlassConfirm } from '@/components/neoteric/glass-confirm'

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export default function ConfirmDemo() {
  const [photos, setPhotos] = useState(12)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 16, width: '100%' }}>
      <GlassConfirm
        ask="Delete 3 photos?"
        onConfirm={async () => {
          await wait(900)
          setPhotos((n) => n - 3)
        }}
        onUndo={() => setPhotos((n) => n + 3)}
        icon={
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.750" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 6h12M8 6V4h4v2M5.500 6l.7 10h7.600l.7-10" />
          </svg>
        }
        disabled={photos < 3}
      >
        Delete 3 of {photos}
      </GlassConfirm>
    </div>
  )
}
