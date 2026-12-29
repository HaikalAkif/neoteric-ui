import { useState } from 'react'

import { GlassPassword } from '@/components/neoteric/glass-password'

const rules = [
  { label: '12 characters or more', test: (v: string) => v.length >= 12 },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
  { label: 'A small and a capital letter', test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
]

export default function PasswordDemo() {
  const [value, setValue] = useState('Tioman7')
  return (
    <div style={{ width: 'min(340px, 100%)' }}>
      <GlassPassword label="New password" value={value} onChange={setValue} rules={rules} />
    </div>
  )
}
