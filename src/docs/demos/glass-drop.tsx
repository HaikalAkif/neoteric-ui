import { useState } from 'react'

import { GlassDrop } from '@/components/neoteric/glass-drop'

export default function DropDemo() {
  const [files, setFiles] = useState<File[]>([])
  return <GlassDrop label="Drop photos here, or choose them" hint="Pictures up to 5 MB" accept="image/*" multiple maxSize={5e6} files={files} onChange={setFiles} />
}
