import { GlassSplit } from '@/components/neoteric/glass-split'

export default function SplitDemo() {
  return (
    <GlassSplit label="Resize the notes" start={42} min={25} max={75} style={{ maxWidth: 560, height: 260 }}>
      <>
        <strong>Notes</strong>
        <p>Bring the small stove. The shop in Juara closes at five.</p>
      </>
      <>
        <strong>Saturday</strong>
        <p>Drag the handle between the two. Press it twice to put it back.</p>
      </>
    </GlassSplit>
  )
}
