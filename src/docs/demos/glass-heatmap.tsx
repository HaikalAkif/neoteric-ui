import { GlassHeatmap } from '@/components/neoteric/glass-heatmap'

// Half a year of dives, with more of them at the weekend and none in a storm.
const dives = Array.from({ length: 182 }, (_, i) => (i > 60 && i < 71 ? 0 : Math.max(0, Math.round(5 + 4 * Math.sin(i / 19) + (i % 7 > 4 ? 5 : 0) + 3 * Math.sin(i * 2.700)))))

export default function HeatmapDemo() {
  return <GlassHeatmap label="Dives in half a year" to={new Date()} values={dives} format={(n) => `${n.toLocaleString()} ${n === 1 ? 'dive' : 'dives'}`} />
}
