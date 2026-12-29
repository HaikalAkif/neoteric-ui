import { useRef, useState } from 'react'

import { GlassActivity } from '@/components/neoteric/glass-activity'
import { GlassAvatars } from '@/components/neoteric/glass-avatars'
import { GlassBloom } from '@/components/neoteric/glass-bloom'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCalendar } from '@/components/neoteric/glass-calendar'
import { GlassChecklist } from '@/components/neoteric/glass-checklist'
import { GlassConfirm } from '@/components/neoteric/glass-confirm'
import { GlassDonut } from '@/components/neoteric/glass-donut'
import { GlassEdit } from '@/components/neoteric/glass-edit'
import { GlassHold } from '@/components/neoteric/glass-hold'
import { GlassKanban } from '@/components/neoteric/glass-kanban'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassSortable } from '@/components/neoteric/glass-sortable'
import { GlassSplit } from '@/components/neoteric/glass-split'
import { GlassStack } from '@/components/neoteric/glass-stack'
import { GlassSwipe } from '@/components/neoteric/glass-swipe'
import { GlassTabs } from '@/components/neoteric/glass-tabs'
import { GlassTags } from '@/components/neoteric/glass-tags'
import { GlassTextarea } from '@/components/neoteric/glass-textarea'
import { GlassTimeline } from '@/components/neoteric/glass-timeline'
import { toast } from '@/components/neoteric/glass-toast'
import { GlassToolbar } from '@/components/neoteric/glass-toolbar'
import { GlassTree } from '@/components/neoteric/glass-tree'
import { GlassTreeTable } from '@/components/neoteric/glass-tree-table'
import { GlassUsage } from '@/components/neoteric/glass-usage'
import { GlassWallet } from '@/components/neoteric/glass-wallet'
import { useWidth } from '@/components/neoteric/use-chart'

import { beachOf, icon, PEOPLE, rm } from './data'
import { BOATS, datesOf, nightsOf, Part, Section, useSite } from './site'

type Cost = { id: string; name: string; price: number; items?: Cost[] }
const MAILS = [
  { id: 'ferry', from: 'Ferry office', text: 'Your boat leaves at 10:30. Be there at 9:45.' },
  { id: 'aina', from: 'Aina', text: 'Bring the good camera!' },
  { id: 'dive', from: 'Dive shop', text: 'Two places left on the wreck dive.' },
]
const PAPERS = [
  { id: 'boats', label: 'Boats', items: [{ id: 'there', label: 'Ferry, there.pdf' }, { id: 'back', label: 'Ferry, back.pdf' }] },
  { id: 'maps', label: 'Maps', items: [{ id: 'walk', label: 'Walk to Juara.svg' }, { id: 'reefs', label: 'Reefs.svg' }] },
  { id: 'park', label: 'Marine park.pdf' },
]
let made = 0

/** The marks of the toolbar, as words with a style. */
const shownNote = (text: string) =>
  text.split('\n').map((line, i) => {
    const item = line.startsWith('- ')
    const parts = (item ? line.slice(2) : line).split(/(\*\*[^*]+\*\*|_[^_]+_)/).map((part, k) => (part.startsWith('**') && part.length > 4 ? <strong key={k}>{part.slice(2, -2)}</strong> : part.startsWith('_') && part.length > 2 ? <em key={k}>{part.slice(1, -1)}</em> : part))
    return (
      <p key={i} data-item={item ? '' : undefined}>
        {parts}
      </p>
    )
  })

export default function Trip() {
  const { place, stay, guests, boat, booked, go, setBooked, saved } = useSite()
  const [name, setName] = useState('')
  const [tasks, setTasks] = useState([
    { id: 'pass', label: 'Pay for the marine park', detail: 'RM 30, at the jetty or here.', done: true },
    { id: 'sun', label: 'Pack sunscreen that spares the reef', done: false },
    { id: 'cash', label: 'Take cash', detail: 'The only machine is in Tekek.', done: false },
  ])
  const [day, setDay] = useState<Date | null>(stay.from)
  const [events, setEvents] = useState([
    { id: 'swim', title: 'Swim before breakfast', start: 480, end: 540, color: '#5cc8d8' },
    { id: 'dive', title: 'The wreck dive', start: 600, end: 720, color: '#f2946f' },
    { id: 'call', title: 'Call home', start: 690, end: 750, color: '#c9a2f2' },
    { id: 'lunch', title: 'Lunch in Tekek', start: 765, end: 840, color: '#8fd19e' },
  ])
  const [stops, setStops] = useState([
    { id: 'kl', title: 'Kuala Lumpur', detail: 'Bus at 3:30, bring a pillow' },
    { id: 'mersing', title: 'Mersing', detail: 'Roti canai, then the jetty' },
    { id: 'tekek', title: 'Tekek', detail: 'Cash and a hat' },
    { id: 'there', title: beachOf(place.beach).title, detail: place.name },
  ])
  const [columns, setColumns] = useState([
    { id: 'todo', title: 'To do', cards: [{ id: 'mask', title: 'Find the masks', detail: 'Under the stairs?' }, { id: 'cat', title: 'Ask Mei about the cat' }] },
    { id: 'doing', title: 'Doing', cards: [{ id: 'food', title: 'Plan the food', detail: 'Four people, four days' }] },
    { id: 'done', title: 'Done', cards: [{ id: 'days', title: 'Agree on the days' }] },
  ])
  const [friends, setFriends] = useState(['Aina', 'Wei Ming', 'Kavitha'])
  const [mails, setMails] = useState(MAILS)
  const [paper, setPaper] = useState<string | null>('walk')
  const [note, setNote] = useState('The shop in Juara closes at **five**.\n- small stove\n- _the good_ coffee\n- a book that may get wet')
  const field = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 700
  const cleared = useRef('')

  const nights = nightsOf(stay)
  const way = BOATS.find((b) => b.value === boat)!
  const crossing = way.price * 2 * (guests.adults + guests.children / 2)
  const costs: Cost[] = [
    { id: 'stay', name: place.name, price: place.price * nights },
    {
      id: 'way',
      name: 'Getting there',
      price: crossing + 90,
      items: [
        { id: 'bus', name: 'Bus', price: 90 },
        { id: 'boat', name: way.label, price: crossing },
      ],
    },
    { id: 'food', name: 'Food', price: 60 * nights * guests.adults },
    { id: 'dives', name: 'Dives', price: 360 },
  ]
  const spent = costs.reduce((sum, c) => sum + c.price, 0)
  const limit = 3000

  const mark = (before: string, after = before) => () => {
    const el = field.current!.querySelector('textarea')!
    const [a, b] = [el.selectionStart, el.selectionEnd]
    setNote(note.slice(0, a) + before + note.slice(a, b) + after + note.slice(b))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(a + before.length, b + before.length)
    })
  }
  const addTo = (what: string) => () => {
    const id = `new-${made++}`
    if (what === 'task') setColumns(columns.map((c, i) => (i ? c : { ...c, cards: [{ id, title: 'A new task' }, ...c.cards] })))
    if (what === 'stop') setStops([...stops, { id, title: 'Somewhere new', detail: 'Drag it to its place' }])
    if (what === 'note') setNote(`${note}\n- `)
    toast({ task: 'A task is on the board', stop: 'A stop is on the way', note: 'A line is in the notes' }[what]!)
  }
  const cards = [
    { id: 'boat', title: way.label, mark: datesOf(stay), color: '#17607d', text: `Mersing to ${beachOf(place.beach).title}, 10:30`, code: 'SLT 4821' },
    { id: 'stay', title: place.name, mark: `${nights} nights`, color: '#8a4a1f', text: `${beachOf(place.beach).title}, ${datesOf(stay)}`, code: 'SLT 0077' },
    { id: 'dive', title: 'Dive pass', mark: '4 dives', color: '#4b3f8f', text: 'Two of four dives are left', code: 'DIV 1932' },
    { id: 'park', title: 'Marine park', mark: 'Paid', color: '#1f6b46', text: 'For everybody, all year', code: 'MP 55 210' },
  ]

  return (
    <div ref={root}>
      <div className="sc-title sc-title-row">
        <div>
          <h1>Your trip</h1>
          <GlassPane radius={22} className="sc-name">
            <strong>
              <Part is="glass-edit">
                <GlassEdit label="Name of the trip" value={name || `${nights} days in ${beachOf(place.beach).title}`} onChange={setName} maxLength={40} />
              </Part>
            </strong>
            <GlassAvatars label="On the trip" people={PEOPLE.slice(0, 3)} size={34} />
          </GlassPane>
        </div>
        {!booked && (
          <GlassPane radius={22} className="sc-card sc-hint">
            <p>
              Nothing is booked yet. This is how it will look with <strong>{place.name}</strong>
              {saved.length > 0 && `, or with one of the ${saved.length} you kept`}.
            </p>
            <GlassButton onClick={() => go('book')}>Book it</GlassButton>
          </GlassPane>
        )}
      </div>

      <h2 className="glass-unseen">Before you go</h2>
      <div className="sc-trio sc-section">
        <Part is="glass-checklist">
          <GlassChecklist label="Before you go" tasks={tasks} onChange={(id, done) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done } : t)))} finished="You are ready to go" />
        </Part>
        <Part is="glass-activity">
          <GlassActivity
            label="Your boat"
            items={[
              { id: 'paid', title: booked ? 'Paid' : 'Held for you', detail: `${guests.adults + guests.children} seats, ${rm(crossing)}`, time: '08:12' },
              { id: 'late', title: 'First boat called off', detail: 'Too much wind at the jetty', time: '09:30', state: 'failed' },
              { id: 'on', title: 'Loading the second one', detail: 'Bags first, then you', time: '10:15', state: 'now' },
              { id: 'there', title: `${beachOf(place.beach).title} jetty`, time: '12:15', state: 'ahead' },
            ]}
          />
        </Part>
        <Part is="glass-tabs">
          <GlassTabs
            label="Getting there"
            tabs={[
              { id: 'bus', label: 'By bus', panel: <p>From TBS in Kuala Lumpur at 23:30 or 3:30. Six hours, and you wake up at the jetty.</p> },
              { id: 'car', label: 'By car', panel: <p>Take the coast road from Kuantan. Parking in Mersing is RM 12 a day, behind the market.</p> },
              { id: 'air', label: 'By plane', panel: <p>From Subang to Tekek in an hour. The runway ends at the sea, so sit on the left.</p> },
            ]}
          />
        </Part>
      </div>

      <Section title="The days" text="Pull an event to another time, or a stop to another place.">
        <div className="sc-days">
          <Part is="glass-calendar">
            <GlassCalendar label="Day of the trip" value={day} onChange={setDay} locale="en-GB" />
          </Part>
          <Part is="glass-timeline">
            <GlassTimeline label={day ? day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'The day'} events={events} onChange={setEvents} from={7} to={15} hour={48} />
          </Part>
          <Part is="glass-sortable">
            <GlassSortable label="Stops on the way" items={stops} onChange={setStops} />
          </Part>
        </div>
      </Section>

      <Section title="Who does what">
        <Part is="glass-kanban">
          <GlassKanban label="Tasks" columns={columns} onChange={setColumns} />
        </Part>
        <div className="sc-pair sc-top">
          <Part is="glass-tags">
            <GlassTags label="Who comes along" value={friends} onChange={setFriends} placeholder="Add a name" suggestions={['Aina', 'Farid', 'Kavitha', 'Mei', 'Wei Ming']} max={8} hint="Enter or a comma adds one" />
          </Part>
          <GlassPane radius={26} className="sc-mails" role="region" aria-label="Messages">
            {mails.map((mail) => (
              <Part key={mail.id} is="glass-swipe">
                <GlassSwipe
                  start={[{ id: 'later', label: 'Later', icon: icon('later'), onPress: () => toast('Back at six this evening') }]}
                  end={[{ id: 'delete', label: 'Delete', tone: 'danger', icon: icon('trash'), onPress: () => setMails(mails.filter((m) => m.id !== mail.id)) }]}
                >
                  <div className="sc-mail">
                    <strong>{mail.from}</strong>
                    <span>{mail.text}</span>
                  </div>
                </GlassSwipe>
              </Part>
            ))}
            {!mails.length && <GlassButton onClick={() => setMails(MAILS)}>Bring the messages back</GlassButton>}
          </GlassPane>
        </div>
      </Section>

      <Section title="The money">
        <div className="sc-pair">
          <Part is="glass-donut">
            <GlassDonut label="Where it goes" format={rm} total="The whole trip" parts={costs.map((c) => ({ id: c.id, label: c.name, value: c.price }))} />
          </Part>
          <div className="sc-stack">
            <Part is="glass-usage">
              <GlassUsage label="Of what you want to spend" limit={limit} used={spent} format={rm} detail={spent < limit ? `${rm(limit - spent)} left for squid` : 'Someone eats rice'} />
            </Part>
            <Part is="glass-tree-table">
              <GlassTreeTable
                label="What it costs"
                rows={costs}
                open={['way']}
                columns={[
                  { key: 'name', title: 'For' },
                  { key: 'price', title: 'Price', align: 'end', show: (c) => rm(c.price) },
                ]}
              />
            </Part>
          </div>
        </div>
      </Section>

      <Section title="Papers and notes">
        <div className="sc-pair">
          <Part is="glass-wallet">
            <GlassWallet label="Your cards" cards={cards}>
              {(card) => (
                <>
                  <p style={{ margin: 0 }}>{card.text}</p>
                  <strong style={{ display: 'block', marginTop: 40, fontSize: 26, letterSpacing: '0.04em' }}>{card.code}</strong>
                </>
              )}
            </GlassWallet>
          </Part>
          <Part is="glass-tree">
            <GlassTree label="Papers" items={PAPERS} selected={paper} onSelect={setPaper} open={['boats', 'maps']} />
          </Part>
        </div>
        <div className="sc-top sc-notes">
          <Part is="glass-toolbar">
            <GlassToolbar
              label="Write"
              groups={[
                [
                  { id: 'bold', label: 'Bold', icon: icon('bold'), onPress: mark('**') },
                  { id: 'italic', label: 'Italic', icon: icon('italic'), onPress: mark('_') },
                ],
                [{ id: 'list', label: 'A line of a list', icon: icon('list'), onPress: mark('\n- ', '') }],
              ]}
            />
          </Part>
          <Part is="glass-confirm">
            <GlassConfirm
              ask="Clear the notes?"
              yes="Clear"
              done="Cleared"
              onConfirm={() => {
                cleared.current = note
                setNote('')
              }}
              onUndo={() => setNote(cleared.current)}
              disabled={!note}
            >
              Clear
            </GlassConfirm>
          </Part>
        </div>
        <Part is="glass-split">
          <GlassSplit label="Resize the notes" stacked={narrow} key={String(narrow)} start={50} min={30} max={70} style={{ height: narrow ? 470 : 300 }}>
            <div ref={field} className="sc-write">
              <Part is="glass-textarea">
                <GlassTextarea label="Notes" value={note} onChange={(e) => setNote(e.target.value)} rows={6} />
              </Part>
            </div>
            <div className="sc-read">{shownNote(note)}</div>
          </GlassSplit>
        </Part>
      </Section>

      <Section title="Other trips">
        <div className="sc-pair">
          <Part is="glass-stack">
            <GlassStack
              label="Trips"
              items={[
                { id: 'langkawi', name: 'Langkawi', when: '2 to 6 May', text: 'Two nights in Pantai Cenang, then the quiet north.' },
                { id: 'cameron', name: 'Cameron Highlands', when: '20 June', text: 'Tea, strawberries, and a jumper for the evening.' },
                { id: 'kinabalu', name: 'Kinabalu', when: '8 to 11 August', text: 'Up at two in the morning for the last part.' },
              ]}
            >
              {(trip) => (
                <>
                  <strong style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    {trip.name} <span style={{ fontWeight: 500 }}>{trip.when}</span>
                  </strong>
                  <p style={{ margin: '4px 0 0' }}>{trip.text}</p>
                </>
              )}
            </GlassStack>
          </Part>
          <GlassPane radius={26} className="sc-card">
            <h3>Stay at home instead</h3>
            <p>It gives the room back and tells the captain.</p>
            <Part is="glass-hold">
              <GlassHold
                danger
                done="Given back"
                onHold={() => {
                  setBooked(false)
                  toast('The trip is off', { detail: 'The captain is sad.', action: { label: 'Undo', onPress: () => setBooked(booked) } })
                }}
              >
                Hold to give it back
              </GlassHold>
            </Part>
          </GlassPane>
        </div>
      </Section>

      <div className="sc-bloom">
        <Part is="glass-bloom">
          <GlassBloom
            label="Add to the trip"
            to="top-left"
            items={[
              { id: 'task', label: 'Task', icon: icon('task', 22), onSelect: addTo('task') },
              { id: 'stop', label: 'Stop', icon: icon('stop', 22), onSelect: addTo('stop') },
              { id: 'note', label: 'Note', icon: icon('note', 22), onSelect: addTo('note') },
            ]}
          />
        </Part>
      </div>
    </div>
  )
}
