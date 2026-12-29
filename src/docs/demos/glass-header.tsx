import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassHeader } from '@/components/neoteric/glass-header'

export default function HeaderDemo() {
  const [here, setHere] = useState('#juara')
  return (
    <GlassHeader
      label="Main"
      brand="Selat"
      here={here}
      onGo={(href, event) => {
        event.preventDefault()
        setHere(href)
      }}
      items={[
        {
          id: 'beaches',
          label: 'Beaches',
          links: [
            { label: 'Juara', href: '#juara', detail: 'Long, quiet, and the sun comes up here.' },
            { label: 'Salang', href: '#salang', detail: 'Clear water, and turtles if you are early.' },
            { label: 'Nipah', href: '#nipah', detail: 'One place to stay, and nothing else.' },
            { label: 'Tekek', href: '#tekek', detail: 'The ferry, the shops and the airstrip.' },
          ],
        },
        {
          id: 'plan',
          label: 'Plan',
          links: [
            { label: 'Getting there', href: '#there', detail: 'Ferries, and when they sail.' },
            { label: 'When to come', href: '#when', detail: 'March to October.' },
          ],
        },
        { id: 'prices', label: 'Prices', href: '#prices' },
      ]}
      end={
        <GlassButton tone="strong" style={{ width: 'auto', margin: 0, padding: '0 18px' }}>
          Book
        </GlassButton>
      }
      style={{ maxWidth: 760, marginBottom: 280 }}
    />
  )
}
