import { GlassTabs } from '@/components/neoteric/glass-tabs'

export default function TabsDemo() {
  return (
    <GlassTabs
      label="Forecast"
      style={{ width: 'min(380px, 100%)' }}
      tabs={[
        { id: 'today', label: 'Today', panel: <p>31° and humid. Thunder from four o’clock, clear by eight.</p> },
        { id: 'week', label: 'Week', panel: <p>Rain most afternoons until Thursday, then three dry days.</p> },
        { id: 'air', label: 'Air', panel: <p>Good. The haze from last week has gone.</p> },
      ]}
    />
  )
}
