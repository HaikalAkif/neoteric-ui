import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassUsage } from '@/components/neoteric/glass-usage'

const gb = (v: number) => `${v} GB`

export default function UsageDemo() {
  return (
    <GlassUsage
      label="Room for photos"
      limit={15}
      format={gb}
      parts={[
        { id: 'photos', label: 'Photos', value: 7.2 },
        { id: 'films', label: 'Films', value: 4.6 },
        { id: 'maps', label: 'Maps', value: 1.1 },
      ]}
      detail="2.1 GB left"
      action={<GlassButton>Get more</GlassButton>}
      style={{ maxWidth: 440 }}
    />
  )
}
