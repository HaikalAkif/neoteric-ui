import { useState } from 'react'

import { GlassDates, type GlassDatesValue } from '@/components/neoteric/glass-dates'

const today = new Date()
const inDays = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n)

export default function DatesDemo() {
  const [stay, setStay] = useState<GlassDatesValue>({ from: inDays(3), to: inDays(8) })
  return <GlassDates label="Your stay" value={stay} onChange={setStay} min={today} months={2} />
}
