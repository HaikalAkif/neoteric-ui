import { useMemo, useRef, useState, type ReactNode } from 'react'

import { GlassActivity } from '@/components/neoteric/glass-activity'
import { GlassBars } from '@/components/neoteric/glass-bars'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassControls } from '@/components/neoteric/glass-controls'
import { GlassDates, type GlassDatesValue } from '@/components/neoteric/glass-dates'
import { GlassDial } from '@/components/neoteric/glass-dial'
import { GlassDonut } from '@/components/neoteric/glass-donut'
import { GlassGauge } from '@/components/neoteric/glass-gauge'
import { GlassHeatmap } from '@/components/neoteric/glass-heatmap'
import { GlassKanban, type GlassKanbanColumn } from '@/components/neoteric/glass-kanban'
import { GlassLine } from '@/components/neoteric/glass-line'
import { GlassMetric } from '@/components/neoteric/glass-metric'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassRange } from '@/components/neoteric/glass-range'
import { GlassRings } from '@/components/neoteric/glass-rings'
import { GlassSidebar } from '@/components/neoteric/glass-sidebar'
import { GlassSignature } from '@/components/neoteric/glass-signature'
import { GlassTextarea } from '@/components/neoteric/glass-textarea'
import { toast } from '@/components/neoteric/glass-toast'
import { GlassTreeTable } from '@/components/neoteric/glass-tree-table'
import { GlassUsage } from '@/components/neoteric/glass-usage'
import { GlassWindow } from '@/components/neoteric/glass-window'
import { useWidth } from '@/components/neoteric/use-chart'

import { useTheme } from '../site/theme'
import { pictureOf, ROOMS, workOf } from './art'
import { icon, type IconName } from './icons'
import { Painting, Tone } from './light'
import { inDays, Part, rm } from './site'

const PARTS: { id: string; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'air', label: 'Air and light', icon: 'drop' },
  { id: 'loans', label: 'Loans', icon: 'crate' },
  { id: 'money', label: 'Money', icon: 'money' },
]
const percent = (v: number) => `${Math.round(v)}%`

export default function Desk() {
  const theme = useTheme()
  const [part, setPart] = useState('today')
  const [folded, setFolded] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 900
  const Page = { today: Today, air: Air, loans: Loans, money: Money }[part]!
  return (
    <Tone is={theme}>
      <div ref={root} className="md-desk" data-tone={theme}>
        <div className="md-desk-wall">
          <Painting work={workOf(theme === 'dark' ? 'twilight' : 'trouville')} alt="" data-dim={theme === 'dark' ? '#0b0c0e8c' : '#e6e8eab3'} />
        </div>
        <div className="md-desk-in">
          <Part is="glass-sidebar">
            <GlassSidebar label="Staff desk" groups={[{ items: PARTS.map((p) => ({ ...p, icon: icon(p.icon) })) }]} active={part} onSelect={setPart} collapsed={folded && !narrow} onCollapse={narrow ? undefined : setFolded} />
          </Part>
          <div key={part} className="md-board">
            <Page narrow={narrow} />
          </div>
        </div>
      </div>
    </Tone>
  )
}

const HOURS = Array.from({ length: 12 }, (_, i) => `${9 + i}:00`)
const INSIDE = [42, 118, 204, 251, 263, 248, 281, 312, null, null, null, null]
const LAST = [38, 96, 170, 226, 240, 231, 244, 262, 238, 190, 121, 60]

function Today() {
  const today = useMemo(() => inDays(0), [])
  // Half a year of visitors: more at the weekend, and hardly anybody in the week of the flood.
  const days = useMemo(() => Array.from({ length: 182 }, (_, i) => (i > 74 && i < 80 ? 0 : Math.round(480 + 260 * Math.sin(i / 23) + ((i + 3) % 7 > 4 ? 420 : 0) + 120 * Math.sin(i * 2.7)))), [])
  return (
    <>
      <Title text="312 people are inside" note="As of 16:00. The house is full at 480." />
      <div className="md-three">
        <Part is="glass-metric">
          <GlassMetric label="Came today" value={1284} change={0.12} since="than last Wednesday" trend={[640, 702, 810, 790, 905, 1102, 1284]} />
        </Part>
        <GlassMetric label="They stay for" value={92} format={(v) => `${Math.floor(v / 60)} h ${Math.round(v % 60)}`} change={0.04} since="than last week" trend={[84, 86, 85, 90, 88, 91, 92]} />
        <GlassMetric label="Wait at the door" value={6} format={(v) => `${Math.round(v)} min`} change={-0.25} lessIsBetter since="than last Wednesday" trend={[9, 8, 11, 8, 7, 8, 6]} />
      </div>
      <div className="md-wide md-columns">
        <div>
          <Part is="glass-line">
            <GlassLine
              label="People inside"
              points={HOURS}
              height={330}
              series={[
                { id: 'today', label: 'Today', values: INSIDE },
                { id: 'last', label: 'Last week', values: LAST },
              ]}
            />
          </Part>
          <Part is="glass-heatmap">
            <GlassHeatmap label="Visitors in half a year" to={today} values={days} format={(n) => `${n.toLocaleString('en')} ${n === 1 ? 'visitor' : 'visitors'}`} locale="en-GB" />
          </Part>
        </div>
        <div>
          <Part is="glass-activity">
            <GlassActivity
              label="What happened"
              items={[
                { id: 'open', title: 'Doors open', detail: '40 people were waiting', time: '09:00' },
                { id: 'class', title: 'School class, 31 children', detail: 'Hana took them', time: '10:30' },
                { id: 'lift', title: 'The lift stood still', detail: 'Eight minutes, nobody inside', time: '13:12', state: 'failed' },
                { id: 'tour', title: 'Tour at The Wheat Field', detail: 'Ravi, 18 people', time: '16:00', state: 'now' },
                { id: 'lamps', title: 'Close the terrace', time: '20:30', state: 'ahead' },
              ]}
            />
          </Part>
          <Part is="glass-donut">
            <GlassDonut
              label="Who came today"
              total="visitors"
              parts={[
                { id: 'adult', label: 'Adults', value: 702 },
                { id: 'student', label: 'Students', value: 298 },
                { id: 'child', label: 'Under 12', value: 171 },
                { id: 'friend', label: 'Friends', value: 113 },
              ]}
            />
          </Part>
        </div>
      </div>
    </>
  )
}

const HUMID: Record<string, number> = { morning: 51, noon: 49, afternoon: 52, evening: 43, night: 50 }

function Air() {
  const [target, setTarget] = useState(21)
  const [allowed, setAllowed] = useState<[number, number]>([45, 55])
  const [mist, setMist] = useState(false)
  const [on, setOn] = useState({ lamps: true, blinds: true, guard: true })
  const [level, setLevel] = useState({ lamps: 42, blinds: 70 })
  // Water in the air helps the driest room.
  const now: Record<string, number> = { ...HUMID, evening: HUMID.evening + (mist ? 6 : 0) }
  const bad = ROOMS.filter((r) => now[r.id] < allowed[0] || now[r.id] > allowed[1])
  const lux = Math.round((on.lamps ? level.lamps * 0.9 : 0) + (on.blinds ? (100 - level.blinds) * 0.6 : 60))
  const set = (what: keyof typeof on) => (value: boolean) => setOn((all) => ({ ...all, [what]: value }))
  return (
    <>
      <Title
        text={!bad.length ? 'The air is right' : bad.length === 1 ? `The ${bad[0].title.toLowerCase()} room is too ${now[bad[0].id] < allowed[0] ? 'dry' : 'wet'}` : `${bad.length} rooms need you`}
        note="Old paint cracks when it dries, and moulds when it is wet. A painting may have 50 lux for years, or 200 for a season."
      />
      <div className="md-three">
        <Part is="glass-gauge">
          <GlassGauge
            label="Evening room, water in the air"
            value={now.evening}
            min={30}
            max={70}
            format={percent}
            zones={[
              { to: allowed[0], label: 'Too dry', tone: 'warning' },
              { to: allowed[1], label: 'Right', tone: 'good' },
              { to: 70, label: 'Too wet', tone: 'critical' },
            ]}
          />
        </Part>
        <GlassPane radius={26} className="md-tile">
          <Part is="glass-dial">
            <GlassDial label="Warmth" value={target} onChange={setTarget} min={16} max={26} step={0.5} format={(v) => `${v}°`} size={176} />
          </Part>
        </GlassPane>
        <Part is="glass-controls">
          <GlassControls
            label="Evening room"
            toggles={[
              { id: 'lamps', label: 'Lamps', icon: icon('sun'), on: on.lamps, onChange: set('lamps'), detail: `${lux} lux` },
              { id: 'blinds', label: 'Blinds', icon: icon('blind'), on: on.blinds, onChange: set('blinds'), detail: on.blinds ? 'Follow the sun' : 'Open' },
              { id: 'mist', label: 'Water', icon: icon('drop'), on: mist, onChange: setMist, detail: mist ? 'On' : 'Off' },
              { id: 'guard', label: 'Alarm', icon: icon('guard'), on: on.guard, onChange: set('guard'), detail: on.guard ? 'From 23:00' : 'Off' },
            ]}
            levels={[
              { id: 'lamps', label: 'Lamps', icon: icon('sun'), value: level.lamps, onChange: (lamps) => setLevel({ ...level, lamps }) },
              { id: 'blinds', label: 'Blinds', icon: icon('blind'), value: level.blinds, onChange: (blinds) => setLevel({ ...level, blinds }) },
            ]}
          />
        </Part>
      </div>
      <div className="md-wide">
        <Part is="glass-bars">
          <GlassBars
            label="Water in the air, by room"
            points={ROOMS.map((r) => ({ id: r.id, label: r.title, value: now[r.id] }))}
            sum={{ label: 'on average', value: ROOMS.reduce((sum, r) => sum + now[r.id], 0) / ROOMS.length }}
            format={percent}
          />
        </Part>
        <GlassPane radius={26} className="md-tile">
          <Part is="glass-range">
            <GlassRange label="Call us outside of" value={allowed} onChange={setAllowed} min={30} max={70} gap={4} format={percent} names={['Lowest', 'Highest']} />
          </Part>
          <p>{bad.length ? `Nur Aina gets a message about: ${bad.map((r) => r.title).join(', ')}.` : 'Nobody gets a message.'}</p>
        </GlassPane>
      </div>
    </>
  )
}

type Loan = { id: string; title: string; detail?: string; work: string }
const LOANS: GlassKanbanColumn<Loan>[] = [
  {
    id: 'asked',
    title: 'Asked for',
    cards: [
      { id: 'l1', title: 'The Pink Cloud', detail: 'Singapore, for spring', work: 'cloud' },
      { id: 'l2', title: 'Point Judith', detail: 'Newport, for a year', work: 'judith' },
    ],
  },
  { id: 'crate', title: 'In the crate', cards: [{ id: 'l3', title: 'A Winter Sky', detail: 'Rests one day before we open it', work: 'winter' }] },
  { id: 'way', title: 'On the way', cards: [{ id: 'l4', title: 'Water Lilies', detail: 'Back from cleaning, Tuesday', work: 'lilies' }] },
  { id: 'wall', title: 'On the wall', cards: [{ id: 'l5', title: 'View of Florence', detail: 'Here until May', work: 'florence' }] },
]

function Loans() {
  const [columns, setColumns] = useState(LOANS)
  const [dates, setDates] = useState<GlassDatesValue>({ from: inDays(12), to: inDays(26) })
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('No new cracks. A little dust along the lower edge of the frame.')
  const [signed, setSigned] = useState(false)
  const days = dates.from && dates.to ? Math.round((+dates.to - +dates.from) / 864e5) : 0
  return (
    <>
      <Title text="The lilies come home on Tuesday" note="Four people carry them, and the door of the noon room comes off its hinges." />
      <Part is="glass-kanban">
        <GlassKanban label="Loans" columns={columns} onChange={setColumns}>
          {(loan) => (
            <div className="md-loan">
              <img src={pictureOf(loan.work, true)} alt="" draggable={false} />
              <strong>{loan.title}</strong>
              <span>{loan.detail}</span>
            </div>
          )}
        </GlassKanban>
      </Part>
      <div className="md-wide">
        <Part is="glass-dates">
          <GlassDates label="The Pink Cloud is away" value={dates} onChange={setDates} min={inDays(0)} months={1} nights={(n) => `${n} days`} locale="en-GB" />
        </Part>
        <GlassPane radius={26} className="md-tile">
          <h3>The Pink Cloud</h3>
          <p>{days ? `${days} days on another wall. It travels in its own crate, and somebody of ours sits next to it.` : 'Choose the day it leaves and the day it is back.'}</p>
          <p>Before it goes, look at it for a long time, and write down what you see.</p>
          <GlassButton onClick={() => setOpen(true)}>Write the report</GlassButton>
        </GlassPane>
      </div>
      <div className="md-window" inert={!open}>
        <Part is="glass-window">
          <GlassWindow title="How it looks today" open={open} onClose={() => setOpen(false)}>
            <img className="md-report" src={pictureOf('cloud', true)} alt="The Pink Cloud" />
            <GlassTextarea label="What you see" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
            <Part is="glass-signature">
              <GlassSignature label="Signed by" onChange={(svg) => setSigned(!!svg)} />
            </Part>
            <GlassButton
              tone="strong"
              disabled={!signed || !text.trim()}
              onClick={() => {
                setOpen(false)
                toast('The report is with the painting')
              }}
            >
              {signed ? 'Put it with the painting' : 'Sign it first'}
            </GlassButton>
          </GlassWindow>
        </Part>
      </div>
    </>
  )
}

type Cost = { id: string; name: string; cost: number; items?: Cost[] }
const COSTS: Cost[] = [
  {
    id: 'people',
    name: 'People',
    cost: 118400,
    items: [
      { id: 'guides', name: 'Guides', cost: 41200 },
      { id: 'guards', name: 'Guards', cost: 52600 },
      { id: 'desk', name: 'Front desk', cost: 24600 },
    ],
  },
  {
    id: 'house',
    name: 'The house',
    cost: 46900,
    items: [
      { id: 'air', name: 'Air and power', cost: 28300 },
      { id: 'roof', name: 'Roof', cost: 18600 },
    ],
  },
  {
    id: 'loans',
    name: 'Loans',
    cost: 31500,
    items: [
      { id: 'crates', name: 'Crates and flights', cost: 19900 },
      { id: 'cover', name: 'Insurance', cost: 11600 },
    ],
  },
  { id: 'paper', name: 'Print and paper', cost: 6200 },
]
const LIMIT = 220000

function Money({ narrow }: { narrow: boolean }) {
  const spent = COSTS.reduce((sum, c) => sum + c.cost, 0)
  return (
    <>
      <Title text={`${rm(LIMIT - spent)} is left`} note="For this month, with the roof already paid." />
      <div className="md-wide md-columns">
        <div>
          <Part is="glass-usage">
            <GlassUsage label="Spent this month" limit={LIMIT} format={rm} parts={COSTS.map((c) => ({ id: c.id, label: c.name, value: c.cost }))} detail={`${rm(LIMIT - spent)} left`} />
          </Part>
          <Part is="glass-tree-table">
            <GlassTreeTable
              label="Where it goes"
              rows={COSTS}
              open={['house', 'loans']}
              sort={{ key: 'cost', down: true }}
              columns={[
                { key: 'name', title: 'For' },
                ...(narrow ? [] : [{ key: 'id' as const, title: 'Share', align: 'end' as const, sorts: false, show: (c: Cost) => percent((c.cost / spent) * 100) }]),
                { key: 'cost', title: 'This month', align: 'end', show: (c) => rm(c.cost) },
              ]}
            />
          </Part>
        </div>
        <div>
          <Part is="glass-rings">
            <GlassRings
              label="This month"
              rings={[
                { id: 'friends', label: 'New friends', value: 84, goal: 100 },
                { id: 'classes', label: 'School classes', value: 22, goal: 30 },
                { id: 'prints', label: 'Prints sold', value: 310, goal: 600 },
              ]}
            />
          </Part>
        </div>
      </div>
    </>
  )
}

const Title = ({ text, note }: { text: string; note: ReactNode }) => (
  <div className="md-board-title">
    <h1>{text}</h1>
    <p>{note}</p>
    <h2 className="glass-unseen">In detail</h2>
  </div>
)
