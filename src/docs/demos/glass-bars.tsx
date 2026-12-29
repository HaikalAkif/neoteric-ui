import { GlassBars } from '@/components/neoteric/glass-bars'

const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const guests = [42, 38, 51, 64, 118, 143, 97]

export default function BarsDemo() {
  return <GlassBars label="Guests who came by boat" points={names.map((name, i) => ({ id: name, label: name, value: guests[i] }))} sum={{ label: 'this week', value: 553 }} style={{ maxWidth: 460 }} />
}
