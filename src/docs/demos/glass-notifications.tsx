import { useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassNotifications } from '@/components/neoteric/glass-notifications'

const all = [
  { id: 'ferry', app: 'Trips', title: 'The ferry leaves at 9:15', text: 'Be at the pier by 8:45.', time: 'now' },
  { id: 'aina', app: 'Messages', title: 'Aina', text: 'Saved you a seat by the window', time: '4 min ago' },
  { id: 'rain', app: 'Weather', title: 'Rain from three o’clock', text: 'It clears by six.', time: '1 h ago' },
]

export default function NotificationsDemo() {
  const [items, setItems] = useState(all)
  if (!items.length) return <GlassButton onClick={() => setItems(all)}>Bring them back</GlassButton>
  return <GlassNotifications label="Notifications" items={items} onDismiss={(id) => setItems((now) => now.filter((n) => n.id !== id))} onClear={() => setItems([])} />
}
