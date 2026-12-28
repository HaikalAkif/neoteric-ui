import { GlassCarousel } from '@/components/neoteric/glass-carousel'

const beaches = [
  { name: 'Juara', text: 'Long and quiet, on the side where the sun comes up.' },
  { name: 'Salang', text: 'Clear water and a reef that starts at your feet.' },
  { name: 'Nipah', text: 'One place to stay, and no road that goes there.' },
  { name: 'Tekek', text: 'The ferry, the shops and the airstrip.' },
  { name: 'Mukut', text: 'Under the twin peaks. You come by boat.' },
]

export default function CarouselDemo() {
  return (
    <GlassCarousel label="Beaches" names={beaches.map((beach) => beach.name)} style={{ maxWidth: 640 }}>
      {beaches.map((beach) => (
        <div key={beach.name} style={{ minHeight: 140 }}>
          <strong style={{ fontSize: 24 }}>{beach.name}</strong>
          <p>{beach.text}</p>
        </div>
      ))}
    </GlassCarousel>
  )
}
