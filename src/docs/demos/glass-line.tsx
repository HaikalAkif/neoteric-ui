import { GlassLine } from '@/components/neoteric/glass-line'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function LineDemo() {
  return (
    <GlassLine
      label="Guests on the island"
      points={months}
      series={[
        { id: 'juara', label: 'Juara', values: [120, 260, 480, 720, 860, 940, 1010, 980, 760, 410, 150, 90] },
        { id: 'salang', label: 'Salang', values: [90, 180, 390, 610, 700, 820, 790, 840, 590, 300, 110, 60] },
        { id: 'tekek', label: 'Tekek', values: [310, 340, 420, 480, 510, 540, 600, 590, 500, 430, 330, 320] },
      ]}
      style={{ maxWidth: 640 }}
    />
  )
}
