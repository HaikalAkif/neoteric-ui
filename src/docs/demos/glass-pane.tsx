import { GlassPane } from '@/components/neoteric/glass-pane'

export default function PaneDemo() {
  return (
    <GlassPane radius={24} style={{ width: 'min(360px, 100%)', padding: 24 }}>
      <strong>Kuala Lumpur to Tokyo</strong>
      <p>Boarding at 23:10 from gate C14. Seat 32A, by the window.</p>
    </GlassPane>
  )
}
