import { useState } from 'react'

import { GlassSearch } from '@/components/neoteric/glass-search'

export default function SearchDemo() {
  const [value, setValue] = useState('')
  return <GlassSearch label="Search the island" placeholder="Beach, boat or food" value={value} onChange={setValue} width={320} />
}
