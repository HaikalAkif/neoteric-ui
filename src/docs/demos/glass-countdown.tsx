import { useState } from 'react'

import { GlassCountdown } from '@/components/neoteric/glass-countdown'

export default function CountdownDemo() {
  const [boat] = useState(() => Date.now() + (2 * 24 * 60 + 4 * 60 + 31) * 60_000)
  return <GlassCountdown label="Until the boat leaves" to={boat} done="The boat is leaving" />
}
