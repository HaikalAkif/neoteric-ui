import { useState } from 'react'

import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassBloom } from '@/components/neoteric/glass-bloom'

const icon = (path: string) => (
  <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
)

export default function BloomDemo() {
  const [last, setLast] = useState('Press, or hold and slide')
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 20, paddingTop: 170 }}>
      <GlassBloom
        label="Add to the trip"
        items={[
          { id: 'photo', label: 'Photo', icon: icon('M3 6.500h3L7.500 4.500h5L14 6.500h3v9H3zM10 13.500a2.700 2.700 0 1 0 0-5.400 2.700 2.700 0 0 0 0 5.400z'), onSelect: () => setLast('Photo added') },
          { id: 'note', label: 'Note', icon: icon('M5 3h7l3.500 3.500V17H5zM8 10h4.500M8 13h4.500'), onSelect: () => setLast('Note added') },
          { id: 'place', label: 'Place', icon: icon('M10 17.500S4.500 12.300 4.500 8.300a5.500 5.500 0 0 1 11 0c0 4-5.500 9.200-5.500 9.200zM10 10a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600z'), onSelect: () => setLast('Place added') },
          { id: 'friend', label: 'Friend', icon: icon('M10 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c.4-3.200 2.800-5 6-5s5.600 1.800 6 5'), onSelect: () => setLast('Friend added') },
        ]}
      />
      <GlassBadge>{last}</GlassBadge>
    </div>
  )
}
