import { Link } from '@tanstack/react-router'

import { GlassAction } from '@/components/neoteric/glass-action'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

import { addCommand } from '../docs/content'
import { BACKDROPS } from './backdrops'
import { useTheme } from './theme'

const Icon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.500 7.500h9v9h-9zM4 12.500H3.500v-9h9V4" />
  </svg>
)

/** Closes every page: the site is made with the library, and says with which parts. */
export default function OwnParts({ item, name }: { item: string; name: string }) {
  const theme = useTheme()
  return (
    <GlassScene paint={BACKDROPS.dunes[theme]} appearance={theme} className="own-parts">
      <GlassPane radius={24} className="own-parts-card">
        <h2>This site is made with its own parts</h2>
        <p>
          The switches around a preview are <Link to="/docs/$slug" params={{ slug: 'glass-segmented' }}>Glass Segmented</Link>, the bead on the rail is a <Link to="/docs/$slug" params={{ slug: 'glass-pane' }}>Glass Pane</Link>, and the button below is <Link to="/docs/$slug" params={{ slug: 'glass-action' }}>Glass Action</Link>.
        </p>
        <GlassAction icon={<Icon />} busy="Copying" done="Copied" failed="Not copied" onPress={() => navigator.clipboard.writeText(`npx ${addCommand(item)}`)}>
          Copy the install of {name}
        </GlassAction>
      </GlassPane>
    </GlassScene>
  )
}
