import { GlassTilt } from '@/components/neoteric/glass-tilt'

export default function TiltDemo() {
  return (
    <GlassTilt
      label="Member card"
      style={{ width: 'min(340px, 78vw)' }}
      back={
        <>
          <strong>For the crew</strong>
          <p>Free kayaks before nine, and the last seat on every boat.</p>
        </>
      }
    >
      <strong style={{ fontSize: 22 }}>Selat Club</strong>
      <span>Since 2019</span>
      <strong style={{ marginTop: 'auto', letterSpacing: '0.12em' }}>0417 2280 1906</strong>
      <span>Nur Aina</span>
    </GlassTilt>
  )
}
