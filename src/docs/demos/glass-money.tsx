import { useState } from 'react'

import { GlassMoney } from '@/components/neoteric/glass-money'

export default function MoneyDemo() {
  const [value, setValue] = useState<number | null>(1250)
  return (
    <div style={{ width: 'min(340px, 100%)' }}>
      <GlassMoney label="For the whole trip" value={value} onChange={setValue} currency="MYR" locale="en-MY" hint={value ? `RM ${Math.round(value / 4).toLocaleString('en-MY')} for each of four` : 'Any amount'} />
    </div>
  )
}
