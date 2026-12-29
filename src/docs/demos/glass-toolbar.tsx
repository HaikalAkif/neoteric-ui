import { useState } from 'react'

import { GlassToolbar } from '@/components/neoteric/glass-toolbar'

const icon = (path: string) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.750" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
)

export default function ToolbarDemo() {
  const [on, setOn] = useState({ bold: true, italic: false, list: false })
  const [turns, setTurns] = useState(0)
  const flip = (name: keyof typeof on) => () => setOn({ ...on, [name]: !on[name] })
  return (
    <GlassToolbar
      label="Text"
      groups={[
        [
          { id: 'undo', label: 'Undo', icon: icon('M4 8h8a4 4 0 0 1 0 8H8M4 8l3.500-3.500M4 8l3.500 3.500'), disabled: turns === 0, onPress: () => setTurns(turns - 1) },
          { id: 'redo', label: 'Redo', icon: icon('M16 8H8a4 4 0 0 0 0 8h4M16 8l-3.500-3.500M16 8l-3.500 3.500'), onPress: () => setTurns(turns + 1) },
        ],
        [
          { id: 'bold', label: 'Bold', icon: icon('M6 4h5a3 3 0 0 1 0 6H6zM6 10h6a3 3 0 0 1 0 6H6z'), on: on.bold, onPress: flip('bold') },
          { id: 'italic', label: 'Italic', icon: icon('M9 4h5M6 16h5M11.500 4l-3 12'), on: on.italic, onPress: flip('italic') },
          { id: 'list', label: 'List', icon: icon('M8 5h8M8 10h8M8 15h8M4 5h.01M4 10h.01M4 15h.01'), on: on.list, onPress: flip('list') },
        ],
      ]}
    />
  )
}
