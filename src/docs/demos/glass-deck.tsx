import { GlassDeck } from '@/components/neoteric/glass-deck'

const beaches = [
  { id: 'juara', title: 'Juara', text: 'Long, quiet, and the sun comes up here.' },
  { id: 'salang', title: 'Salang', text: 'Clear water, and turtles if you are early.' },
  { id: 'nipah', title: 'Nipah', text: 'One place to stay, and nothing else.' },
  { id: 'tekek', title: 'Tekek', text: 'The ferry, the shops and the airstrip.' },
  { id: 'mukut', title: 'Mukut', text: 'Under the twin peaks, by boat only.' },
]

export default function DeckDemo() {
  return (
    <GlassDeck label="Beaches" cards={beaches} onDecide={() => {}} empty="That was the last beach">
      {(beach) => (
        <>
          <strong style={{ fontSize: 24 }}>{beach.title}</strong>
          <p>{beach.text}</p>
        </>
      )}
    </GlassDeck>
  )
}
