import { useState } from 'react'

import { GlassCalendar } from '@/components/neoteric/glass-calendar'

export default function CalendarDemo() {
  const [day, setDay] = useState<Date | null>(new Date())
  return <GlassCalendar label="Day of the trip" value={day} onChange={setDay} />
}
