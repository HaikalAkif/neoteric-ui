import { GlassDonut } from '@/components/neoteric/glass-donut'

export default function DonutDemo() {
  return (
    <GlassDonut
      label="Where the money goes"
      format={(v) => `RM ${v.toLocaleString('en')}`}
      total="The whole trip"
      parts={[
        { id: 'stay', label: 'Places to stay', value: 1255 },
        { id: 'food', label: 'Food', value: 600 },
        { id: 'way', label: 'Getting there', value: 410 },
        { id: 'dives', label: 'Dives', value: 360 },
      ]}
    />
  )
}
