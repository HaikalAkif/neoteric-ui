import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassSwipe } from '@/components/neoteric/glass-swipe'

const mails = [
  { id: 'ferry', from: 'Ferry office', text: 'Your boat leaves at 10:30 tomorrow.' },
  { id: 'aina', from: 'Aina', text: 'Bring the good camera!' },
  { id: 'dive', from: 'Dive shop', text: 'Two places left on the wreck dive.' },
]
const icon = (path: string) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.750" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
)

export default function SwipeDemo() {
  const [gone, setGone] = useState<string[]>([])
  const [read, setRead] = useState<string[]>(['dive'])
  const left = mails.filter((mail) => !gone.includes(mail.id))
  return (
    <GlassPane radius={26} style={{ width: 'min(400px, 100%)', padding: 8 }}>
      {left.map((mail) => (
        <GlassSwipe
          key={mail.id}
          start={[{ id: 'read', label: 'Read', icon: icon('m4 10.500 4 4 8-9'), onPress: () => setRead(read.includes(mail.id) ? read.filter((id) => id !== mail.id) : [...read, mail.id]) }]}
          end={[
            { id: 'keep', label: 'Later', icon: icon('M10 5.500V10l3 2M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'), onPress: () => {} },
            { id: 'delete', label: 'Delete', tone: 'danger', icon: icon('M4 6h12M8 6V4h4v2M5.500 6l.7 10h7.600l.7-10'), onPress: () => setGone([...gone, mail.id]) },
          ]}
        >
          <div style={{ display: 'grid', alignContent: 'center', minHeight: 72, padding: '8px 16px', textAlign: 'start' }}>
            <strong style={{ fontWeight: read.includes(mail.id) ? 500 : 700 }}>{mail.from}</strong>
            <span>{mail.text}</span>
          </div>
        </GlassSwipe>
      ))}
      {!left.length && <GlassButton style={{ margin: 0 }} onClick={() => setGone([])}>Bring them back</GlassButton>}
    </GlassPane>
  )
}
