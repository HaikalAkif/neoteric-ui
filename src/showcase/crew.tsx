import { useMemo, useRef, useState } from 'react'

import { GlassBars } from '@/components/neoteric/glass-bars'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassHeatmap } from '@/components/neoteric/glass-heatmap'
import { GlassLine } from '@/components/neoteric/glass-line'
import { GlassMetric } from '@/components/neoteric/glass-metric'
import { GlassRings } from '@/components/neoteric/glass-rings'
import { GlassSidebar } from '@/components/neoteric/glass-sidebar'
import { GlassTable } from '@/components/neoteric/glass-table'
import { useWidth } from '@/components/neoteric/use-chart'

import { BEACHES, beachOf, icon, PLACES, rm, type Place } from './data'
import { inDays, Part } from './site'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
/** The same number from 0 to 1 for the same place, so that the demo always tells the same story. */
const chance = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1

const WEEKS = [
  { taken: 48210, more: 0.124, guests: 553, boats: 0.93, late: 11, lateBy: -0.08, trend: [30, 34, 33, 38, 36, 41, 44, 48] },
  { taken: 42890, more: 0.052, guests: 498, boats: 0.96, late: 12, lateBy: 0.09, trend: [28, 30, 34, 33, 38, 36, 41, 43] },
]

export default function Crew() {
  const [part, setPart] = useState('all')
  const [folded, setFolded] = useState(false)
  const [week, setWeek] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 900
  const one = part === 'all' ? null : part
  const share = one ? 0.12 + chance(BEACHES.findIndex((b) => b.id === one) + 3) * 0.2 : 1
  const now = WEEKS[week]
  const seed = week * 7 + (one ? one.length * 13 : 0)
  const points = useMemo(() => DAYS.map((label, i) => ({ id: label, label, value: Math.round((52 + chance(i + seed) * 40 + (i > 3 ? 58 : 0)) * share) })), [seed, share])
  const days = useMemo(() => Array.from({ length: 182 }, (_, i) => Math.round(Math.max(0, Math.sin((i / 182) * Math.PI) * 11 + chance(i) * 7 - 4))), [])
  const today = useMemo(() => inDays(0), [])
  const shown = BEACHES.filter((b) => (one ? b.id === one : ['juara', 'salang', 'tekek'].includes(b.id)))
  const all = { id: 'all', label: narrow ? 'All' : 'All of Selat', icon: icon('crew') }
  const beaches = BEACHES.map((b) => ({ id: b.id, label: b.title, icon: icon('wave'), hint: String(PLACES.filter((p) => p.beach === b.id).length) }))
  const groups = narrow ? [{ items: [all, ...beaches] }] : [{ items: [all] }, { title: 'Beaches', items: beaches }]
  return (
    <div ref={root} className="sc-crew">
      <Part is="glass-sidebar">
        <GlassSidebar label="What to look at" groups={groups} active={part} onSelect={setPart} collapsed={folded && !narrow} onCollapse={narrow ? undefined : setFolded} />
      </Part>
      <div className="sc-board">
        <div className="sc-title sc-title-row">
          <div>
            <h1>{one ? beachOf(one as 'juara').title : 'Good morning, crew'}</h1>
            <p>{week ? 'The week before' : 'This week'}, until this morning.</p>
          </div>
          <GlassButton onClick={() => setWeek(1 - week)}>{week ? 'This week' : 'The week before'}</GlassButton>
        </div>
        <h2 className="glass-unseen">The numbers</h2>
        <div className="sc-metrics">
          <Part is="glass-metric">
            <GlassMetric label="Taken" value={now.taken * share} format={rm} change={now.more} since="than the week before" trend={now.trend} />
          </Part>
          <GlassMetric label="Guests" value={Math.round(now.guests * share)} change={0.061} since="than the week before" trend={[...now.trend].reverse().map((v, i) => v + i * 3)} />
          <GlassMetric label="Boats on time" value={now.boats} format={(v) => `${Math.round(v * 100)}%`} change={-0.02} since="than the week before" />
          <GlassMetric label="Wait at the jetty" value={now.late} format={(v) => `${v} min`} change={now.lateBy} lessIsBetter since="than the week before" />
        </div>
        <Part is="glass-line">
          <GlassLine
            label="Guests in a year"
            points={MONTHS}
            series={shown.map((b, k) => ({ id: b.id, label: b.title, values: MONTHS.map((_, i) => Math.round(90 + Math.max(0, Math.sin(((i - 0.6 - k * 0.3) / 11) * Math.PI)) * (840 - k * 150) + chance(i + k * 12) * 60)) }))}
          />
        </Part>
        <div className="sc-pair">
          <Part is="glass-bars">
            <GlassBars label="Came by boat" points={points} sum={{ label: 'in the week', value: points.reduce((sum, p) => sum + p.value, 0) }} />
          </Part>
          <Part is="glass-rings">
            <GlassRings
              label="Today"
              rings={[
                { id: 'rooms', label: 'Rooms made', value: Math.round(31 * share), goal: Math.max(1, Math.round(34 * share)) },
                { id: 'bags', label: 'Bags carried', value: Math.round(148 * share), goal: Math.max(1, Math.round(210 * share)) },
                { id: 'fish', label: 'Dinners cooked', value: Math.round(52 * share), goal: Math.max(1, Math.round(96 * share)) },
              ]}
            />
          </Part>
        </div>
        <div className="sc-pair">
          <Part is="glass-heatmap">
            <GlassHeatmap label="Dives in half a year" to={today} values={days} format={(n) => `${n} ${n === 1 ? 'dive' : 'dives'}`} locale="en-GB" />
          </Part>
          <GlassTable
            label="Best places"
            rows={PLACES.filter((p) => !one || p.beach === one).slice(0, 5)}
            sort={{ key: 'stars', down: true }}
            columns={[
              { key: 'name', title: 'Place' },
              { key: 'stars', title: 'Stars', align: 'end' },
              ...(narrow ? [] : [{ key: 'price' as const, title: 'A night', align: 'end' as const, show: (p: Place) => rm(p.price) }]),
            ]}
          />
        </div>
      </div>
    </div>
  )
}
