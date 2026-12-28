import { useState } from 'react'

import { GlassTags } from '@/components/neoteric/glass-tags'

export default function TagsDemo() {
  const [value, setValue] = useState(['Aina', 'Wei Ming', 'Kavitha'])
  return <GlassTags label="Who comes along" value={value} onChange={setValue} placeholder="Add a name" suggestions={['Aina', 'Farid', 'Kavitha', 'Mei', 'Wei Ming']} max={6} hint="Enter or a comma adds one" style={{ maxWidth: 400 }} />
}
