import { useState } from 'react'

import { GlassCode } from '@/components/neoteric/glass-code'

export default function CodeDemo() {
  const [code, setCode] = useState('')
  const full = code.length === 6
  return <GlassCode label="Code from your message" value={code} onChange={setCode} hint={full && code === '246810' ? 'That is the one' : 'Try 246810'} error={full && code !== '246810' ? 'That is not the code' : undefined} />
}
