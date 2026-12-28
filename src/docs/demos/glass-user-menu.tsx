import { useState } from 'react'

import { GlassUserMenu } from '@/components/neoteric/glass-user-menu'

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

export default function UserMenuDemo() {
  const [plan, setPlan] = useState('Free')
  return (
    <GlassUserMenu
      name="Aina Rahman"
      detail={`${plan} plan`}
      align="start"
      items={[
        { id: 'trips', label: 'Your trips', hint: '3', icon: <Icon d="M3 6.5 7.5 4l5 2.5L17 4v9.5L12.5 16l-5-2.5L3 16Z" />, onSelect: () => {} },
        { id: 'plan', label: plan === 'Free' ? 'Get the Plus plan' : 'Back to Free', icon: <Icon d="m10 3 2 4.5 5 .5-3.7 3.3 1 4.7-4.3-2.5L5.7 16l1-4.7L3 8l5-.5Z" />, onSelect: () => setPlan(plan === 'Free' ? 'Plus' : 'Free') },
        { id: 'out', label: 'Sign out', line: true, icon: <Icon d="M8 4H4.5v12H8m4-9 3 3-3 3m3-3H8" />, onSelect: () => {} },
      ]}
    />
  )
}
