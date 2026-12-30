import { useState } from 'react'

import { GlassBreadcrumbs } from '@/components/neoteric/glass-breadcrumbs'

const path = ['Library', 'Trips', 'Malaysia', 'Kedah', 'Langkawi']
const house = (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
    <path d="m3 9 7-6 7 6v8h-5v-5H8v5H3z" />
  </svg>
)

export default function BreadcrumbsDemo() {
  const [depth, setDepth] = useState(path.length)
  return <GlassBreadcrumbs max={3} items={path.slice(0, depth).map((label, i) => ({ label, icon: i ? undefined : house, onPress: () => setDepth(i + 1) }))} />
}
