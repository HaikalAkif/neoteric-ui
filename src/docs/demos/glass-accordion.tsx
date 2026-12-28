import { GlassAccordion } from '@/components/neoteric/glass-accordion'

export default function AccordionDemo() {
  return (
    <GlassAccordion
      open={['bags']}
      style={{ width: 'min(400px, 100%)' }}
      items={[
        { id: 'bags', title: 'How many bags can I take?', body: <p>One of 7 kg in the cabin, and one of 20 kg in the hold.</p> },
        { id: 'seat', title: 'Can I change my seat?', body: <p>Yes, until the gate opens. It is free from 48 hours before the flight.</p> },
        { id: 'late', title: 'What if my flight is late?', body: <p>After two hours you get a meal, and after five you can have your money back.</p> },
      ]}
    />
  )
}
