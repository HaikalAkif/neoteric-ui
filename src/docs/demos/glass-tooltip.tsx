import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassTooltip } from '@/components/neoteric/glass-tooltip'

export default function TooltipDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
      <GlassTooltip text="Everyone with the link can see it">
        <GlassButton>Share</GlassButton>
      </GlassTooltip>
      <GlassTooltip text="Kept for 30 days" side="bottom">
        <GlassButton>Archive</GlassButton>
      </GlassTooltip>
    </div>
  )
}
