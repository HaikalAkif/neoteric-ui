import { GlassForm } from '@/components/neoteric/glass-form'

export default function FormDemo() {
  return (
    <GlassForm
      title="Ask for a room"
      detail="We answer within a day."
      fields={[
        { name: 'name', label: 'Name', required: true, autoComplete: 'off' },
        { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'off' },
        {
          name: 'room',
          label: 'Room',
          type: 'select',
          required: true,
          options: [
            { value: 'hut', label: 'Beach hut' },
            { value: 'tree', label: 'Tree house' },
            { value: 'dorm', label: 'Dorm bed' },
          ],
        },
        { name: 'note', label: 'Anything else', type: 'textarea', maxLength: 200 },
      ]}
      onSend={() => new Promise((done) => setTimeout(done, 1200))}
      send="Ask"
    />
  )
}
