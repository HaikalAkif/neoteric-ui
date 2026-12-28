import { useState } from 'react'

import { GlassAction } from '@/components/neoteric/glass-action'

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export default function ActionDemo() {
  const [tries, setTries] = useState(0)
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
      <GlassAction
        busy="Saving"
        done="Saved"
        onPress={() => wait(1400)}
        icon={
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 3v9m-3.5-3.5L10 12l3.5-3.5M4 16.5h12" />
          </svg>
        }
      >
        Save trip
      </GlassAction>
      <GlassAction
        busy="Sending"
        done="Sent"
        failed="No signal. Try again"
        onPress={async () => {
          await wait(1200)
          setTries(tries + 1)
          if (tries % 2 === 0) throw new Error('No signal')
        }}
      >
        Send photos
      </GlassAction>
    </div>
  )
}
