import { useState } from 'react'

import { GlassMenu } from '@/components/neoteric/glass-menu'

export default function MenuDemo() {
  const [last, setLast] = useState('Photo')
  return (
    <GlassMenu
      label={last}
      items={[
        { id: 'copy', label: 'Copy', hint: '⌘C', onSelect: () => setLast('Copied') },
        { id: 'move', label: 'Move to album', onSelect: () => setLast('Moved') },
        { id: 'print', label: 'Print', disabled: true, onSelect: () => {} },
        { id: 'hide', label: 'Hide', hint: 'H', onSelect: () => setLast('Hidden') },
      ]}
    />
  )
}
