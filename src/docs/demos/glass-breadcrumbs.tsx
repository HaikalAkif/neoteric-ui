import { useState } from 'react'

import { GlassBreadcrumbs } from '@/components/neoteric/glass-breadcrumbs'

const path = ['Library', 'Trips', 'Langkawi']

export default function BreadcrumbsDemo() {
  const [depth, setDepth] = useState(path.length)
  return <GlassBreadcrumbs items={path.slice(0, depth).map((label, i) => ({ label, onPress: () => setDepth(i + 1) }))} />
}
