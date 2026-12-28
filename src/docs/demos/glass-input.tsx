import { useState } from 'react'

import { GlassInput } from '@/components/neoteric/glass-input'

export default function InputDemo() {
  const [email, setEmail] = useState('')
  const [left, setLeft] = useState(false)
  const wrong = left && email !== '' && !email.includes('@')
  return (
    <div style={{ display: 'grid', gap: 12, width: 'min(340px, 100%)' }}>
      <GlassInput label="Album" defaultValue="Langkawi 2026" />
      <GlassInput
        label="Share with"
        type="email"
        placeholder="name@example.com"
        hint="They get a link to the album."
        error={wrong ? 'An email address needs an @.' : undefined}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setLeft(true)}
      />
    </div>
  )
}
