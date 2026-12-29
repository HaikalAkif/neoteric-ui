import { GlassHover } from '@/components/neoteric/glass-hover'
import { GlassPane } from '@/components/neoteric/glass-pane'

export default function HoverDemo() {
  return (
    <GlassPane radius={26} style={{ width: 'min(420px, 100%)', padding: 24 }}>
      <p>
        The boat stops at{' '}
        <GlassHover
          label="About Salang"
          card={
            <>
              <strong style={{ fontSize: 17 }}>Salang</strong>
              <span style={{ display: 'block', margin: '4px 0 12px' }}>Clear water, and a reef that starts at your feet. Turtles, if you are early.</span>
              <small>12 places to stay, 40 minutes from Tekek</small>
            </>
          }
        >
          <a href="#salang" style={{ color: 'inherit', fontWeight: 650, textUnderlineOffset: 4 }}>
            Salang
          </a>
        </GlassHover>{' '}
        first, and goes on to the quiet side of the island after that.
      </p>
    </GlassPane>
  )
}
