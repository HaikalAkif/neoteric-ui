import { useState } from 'react'

import { GlassCombobox } from '@/components/neoteric/glass-combobox'

const cities = ['Amsterdam', 'Auckland', 'Bangkok', 'Cape Town', 'Georgetown', 'Istanbul', 'Jakarta', 'Kuala Lumpur', 'Kuching', 'Lisbon', 'Melbourne', 'Seoul', 'Singapore', 'Tokyo', 'Vancouver'].map((label) => ({ value: label, label }))

export default function ComboboxDemo() {
  const [city, setCity] = useState<string | null>('Kuala Lumpur')
  return (
    <div style={{ width: 'min(320px, 100%)' }}>
      <GlassCombobox label="Fly from" options={cities} value={city} onChange={setCity} empty="No flights from there" />
    </div>
  )
}
