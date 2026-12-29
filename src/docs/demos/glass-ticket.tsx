import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassTicket } from '@/components/neoteric/glass-ticket'

export default function TicketDemo() {
  const [torn, setTorn] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'center', width: '100%' }}>
      <GlassTicket
        label="Boarding pass"
        torn={torn}
        onTear={() => setTorn(true)}
        stub={
          <div>
            <small>Seat</small>
            <strong style={{ display: 'block', fontSize: 26 }}>14A</strong>
          </div>
        }
      >
        <small>Mersing to Tioman</small>
        <strong style={{ display: 'block', fontSize: 26 }}>10:30</strong>
        <p style={{ marginTop: 18 }}>Pier 2. Be there half an hour before it sails.</p>
      </GlassTicket>
      {torn && <GlassButton onClick={() => setTorn(false)}>Print another</GlassButton>}
    </div>
  )
}
