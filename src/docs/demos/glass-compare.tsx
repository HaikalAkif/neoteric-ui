import { GlassCompare } from '@/components/neoteric/glass-compare'

export default function CompareDemo() {
  return (
    <GlassCompare
      label="The island by day and by night"
      before={{ src: '/pictures/island-day.svg', alt: 'A sketch map of Pulau Tioman in daylight', label: 'Day' }}
      after={{ src: '/pictures/island-night.svg', alt: 'The same map at night, with the villages lit', label: 'Night' }}
      style={{ maxWidth: 560, borderRadius: 20 }}
    />
  )
}
