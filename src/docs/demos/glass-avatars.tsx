import { GlassAvatars } from '@/components/neoteric/glass-avatars'
import { GlassPane } from '@/components/neoteric/glass-pane'

export default function AvatarsDemo() {
  return (
    <GlassPane radius={26} style={{ width: 'min(400px, 100%)', padding: '18px 22px' }}>
      <GlassAvatars
        label="On the trip"
        names
        people={[
          { id: 'aina', name: 'Nur Aina', status: 'here' },
          { id: 'wei', name: 'Wei Jie', status: 'busy' },
          { id: 'kavi', name: 'Kavi Raj', status: 'away' },
          { id: 'mei', name: 'Mei Lin' },
          { id: 'faris', name: 'Faris Hakim' },
          { id: 'sofea', name: 'Sofea Tan' },
        ]}
      />
    </GlassPane>
  )
}
