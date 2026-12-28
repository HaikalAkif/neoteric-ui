import { useState } from 'react'

import { GlassCommand } from '@/components/neoteric/glass-command'
import { GlassDock } from '@/components/neoteric/glass-dock'

export default function CommandDemo() {
  const [open, setOpen] = useState(false)
  const [said, setSaid] = useState('Open the commands')
  const say = (text: string) => () => setSaid(text)
  return (
    <>
      <GlassDock label="Actions" items={[{ id: 'open', label: said, icon: null, onPress: () => setOpen(true) }]} />
      <GlassCommand
        open={open}
        onClose={() => setOpen(false)}
        commands={[
          { id: 'new', label: 'New note', group: 'Notes', hint: 'N', run: say('Note made') },
          { id: 'find', label: 'Find in notes', group: 'Notes', words: 'search', run: say('Finding') },
          { id: 'share', label: 'Share this note', group: 'Notes', words: 'send link', run: say('Link copied') },
          { id: 'theme', label: 'Change the theme', group: 'Settings', words: 'dark light', run: say('Theme changed') },
        ]}
      />
    </>
  )
}
