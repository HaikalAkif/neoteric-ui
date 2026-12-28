import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassPane } from '@/components/neoteric/glass-pane'

export default function BadgeDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <GlassBadge dot="live">Recording</GlassBadge>
      <GlassBadge appearance="light">Beta</GlassBadge>
      <GlassPane style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 12px 12px 20px' }}>
        Family album <GlassBadge>58</GlassBadge>
      </GlassPane>
    </div>
  )
}
