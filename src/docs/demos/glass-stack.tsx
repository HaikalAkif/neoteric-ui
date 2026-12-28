import { GlassStack } from '@/components/neoteric/glass-stack'

const trips = [
  { id: 'tioman', name: 'Tioman', when: '14 to 17 March', text: 'Ferry from Mersing at 10:30. The hut is in Juara, on the far side.' },
  { id: 'langkawi', name: 'Langkawi', when: '2 to 6 May', text: 'Two nights in Pantai Cenang, then the quiet north.' },
  { id: 'cameron', name: 'Cameron Highlands', when: '20 June', text: 'Tea, strawberries, and a jumper for the evening.' },
  { id: 'kinabalu', name: 'Kinabalu', when: '8 to 11 August', text: 'The climb starts at Timpohon Gate. Up at two in the morning for the last part.' },
]

export default function StackDemo() {
  return (
    <GlassStack label="Trips" items={trips} style={{ maxWidth: 380 }}>
      {(trip) => (
        <>
          <strong style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            {trip.name} <span style={{ fontWeight: 500 }}>{trip.when}</span>
          </strong>
          <p style={{ margin: '4px 0 0' }}>{trip.text}</p>
        </>
      )}
    </GlassStack>
  )
}
