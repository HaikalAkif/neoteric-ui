import { GlassActivity } from '@/components/neoteric/glass-activity'

export default function ActivityDemo() {
  return (
    <GlassActivity
      label="Your boat"
      items={[
        { id: 'paid', title: 'Paid', detail: 'Two seats, RM 140', time: '08:12' },
        { id: 'late', title: 'First boat called off', detail: 'Too much wind at the jetty', time: '09:30', state: 'failed' },
        { id: 'on', title: 'On the water', detail: 'About 40 minutes to go', time: '11:05', state: 'now' },
        { id: 'there', title: 'Tekek jetty', time: '12:15', state: 'ahead' },
        { id: 'room', title: 'Your room', time: '13:00', state: 'ahead' },
      ]}
    />
  )
}
