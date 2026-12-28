import { GlassLoupe } from '@/components/neoteric/glass-loupe'

export default function LoupeDemo() {
  return <GlassLoupe src="/pictures/island-day.svg" alt="A sketch map of Pulau Tioman with very small notes on it" zoom={3} start={{ x: 0.52, y: 0.527 }} style={{ maxWidth: 560, borderRadius: 20 }} />
}
