import { useState } from 'react'

import { GlassTimeline } from '@/components/neoteric/glass-timeline'

export default function TimelineDemo() {
  const [events, setEvents] = useState([
    { id: 'ferry', title: 'Ferry to the island', start: 510, end: 600, color: '#5cc8d8' },
    { id: 'dive', title: 'First dive', start: 630, end: 735, color: '#f2946f' },
    { id: 'call', title: 'Call home', start: 690, end: 720, color: '#c9a2f2' },
    { id: 'lunch', title: 'Lunch in Tekek', start: 765, end: 825, color: '#8fd19e' },
  ])
  return <GlassTimeline label="Saturday" events={events} onChange={setEvents} from={8} to={14} hour={54} />
}
