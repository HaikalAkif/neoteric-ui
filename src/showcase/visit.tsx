import { useMemo, useRef, useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassChecklist } from '@/components/neoteric/glass-checklist'
import { GlassDateReel } from '@/components/neoteric/glass-date-reel'
import { GlassDeck } from '@/components/neoteric/glass-deck'
import { GlassEdit } from '@/components/neoteric/glass-edit'
import { GlassHold } from '@/components/neoteric/glass-hold'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassProgress } from '@/components/neoteric/glass-progress'
import { GlassRating } from '@/components/neoteric/glass-rating'
import { GlassReactions } from '@/components/neoteric/glass-reactions'
import { GlassSortable } from '@/components/neoteric/glass-sortable'
import { GlassSplit } from '@/components/neoteric/glass-split'
import { GlassStack } from '@/components/neoteric/glass-stack'
import { GlassSwipe } from '@/components/neoteric/glass-swipe'
import { GlassTextarea } from '@/components/neoteric/glass-textarea'
import { GlassTimeline } from '@/components/neoteric/glass-timeline'
import { toast } from '@/components/neoteric/glass-toast'
import { GlassToolbar } from '@/components/neoteric/glass-toolbar'
import { GlassTree } from '@/components/neoteric/glass-tree'
import { GlassWallet } from '@/components/neoteric/glass-wallet'
import { useWidth } from '@/components/neoteric/use-chart'

import { clock, pictureOf, ROOMS, roomOf, workOf, WORKS } from './art'
import { icon } from './icons'
import { Painting, Tone } from './light'
import { closes, inDays, longDay, Part, useSite } from './site'

/** Minutes for each painting, and the way to the next one. */
const STAY = 20
const WALK = 5
const FLOORS = [
  { id: 'ground', label: 'Ground floor', rooms: ['morning', 'noon'], more: ['Tickets and lockers', 'Shop'] },
  { id: 'first', label: 'First floor', rooms: ['afternoon', 'evening'], more: ['Drawing table'] },
  { id: 'top', label: 'Under the roof', rooms: ['night'], more: ['Terrace'] },
]
const TREE = FLOORS.map((f) => ({
  id: f.id,
  label: f.label,
  items: [
    ...ROOMS.filter((r) => f.rooms.includes(r.id)).map((r) => ({ id: r.id, label: `${r.title} room`, items: WORKS.filter((w) => roomOf(w) === r).map((w) => ({ id: w.id, label: w.title })) })),
    ...f.more.map((label) => ({ id: label, label })),
  ],
}))
const LETTERS = [
  { id: 'hana', from: 'Hana Idris, guide', text: 'I kept two folding stools for you, by the lift.' },
  { id: 'shop', from: 'The shop', text: 'Your print is ready. It dries until four.' },
  { id: 'desk', from: 'Front desk', text: 'Rain is likely on the way here. We have umbrellas to lend.' },
]
const PAST = [
  { id: 'nov', name: 'With the whole class', when: '14 November', text: 'Thirty-one of us. Two got lost in the night room, and liked it.' },
  { id: 'aug', name: 'Only an hour', when: '2 August', text: 'Three paintings, and then the ferry.' },
  { id: 'may', name: 'The first time', when: '9 May', text: 'You stayed until the lamps went out.' },
]

/** The marks of the toolbar, as words with a style. */
const shown = (text: string) =>
  text
    .split('\n')
    .map((line, i) => (
      <p key={i}>
        {line
          .split(/(\*\*[^*]+\*\*|_[^_]+_)/)
          .map((part, k) => (part.length > 4 && part.startsWith('**') ? <strong key={k}>{part.slice(2, -2)}</strong> : part.length > 2 && part.startsWith('_') ? <em key={k}>{part.slice(1, -1)}</em> : part))}
      </p>
    ))

export default function Visit() {
  const { route, setRoute, keep, go, day, setDay, hour, setHour, booked, setBooked, guests } = useSite()
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 900
  const [name, setName] = useState('')
  const [seen, setSeen] = useState<string[]>([])
  /** Paintings that were pulled to a time of their own. */
  const [own, setOwn] = useState<Record<string, { start: number; end: number }>>({})
  const [tasks, setTasks] = useState([
    { id: 'bag', label: 'Leave the big bag at home', detail: 'Lockers fit a sheet of A4.', done: false },
    { id: 'jumper', label: 'Take a jumper', detail: 'It is 21 degrees inside, for the paintings.', done: true },
    { id: 'pencil', label: 'Pack a pencil', detail: 'Pens stay in the locker.', done: false },
  ])
  const [place, setPlace] = useState<string | null>('pourville')
  // The deck stays as it was dealt, also when a card of it goes on the route.
  const [deck] = useState(() => WORKS.filter((w) => !route.includes(w.id)).filter((_, i) => i % 3 === 1))
  const [letters, setLetters] = useState(LETTERS)
  const [stars, setStars] = useState(0)
  const [felt, setFelt] = useState<string[]>([])
  const [words, setWords] = useState('We came for **Monet** and stayed for _the storm_.')
  const [left, setLeft] = useState(false)
  const field = useRef<HTMLDivElement>(null)

  const works = route.map(workOf)
  const arrival = useMemo(() => {
    const at = new Date(day)
    at.setHours(Math.floor(hour), (hour % 1) * 60)
    return at
  }, [day, hour])
  const events = works.map((w, i) => {
    const start = hour * 60 + 10 + i * (STAY + WALK)
    return { id: w.id, title: w.title, ...(own[w.id] ?? { start, end: start + STAY }) }
  })
  const ends = Math.max(hour * 60 + 60, ...events.map((e) => e.end))
  const reorder = (ids: string[]) => {
    setOwn({})
    setRoute(ids)
  }
  const mark = (sign: string) => () => {
    const el = field.current!.querySelector('textarea')!
    const [a, b] = [el.selectionStart, el.selectionEnd]
    setWords(words.slice(0, a) + sign + words.slice(a, b) + sign + words.slice(b))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(a + sign.length, b + sign.length)
    })
  }
  const spot = WORKS.find((w) => w.id === place)
  const people = guests.adult + guests.student + guests.child
  const cards = [
    { id: 'ticket', title: 'Ticket', mark: clock(hour), color: '#1d4f8a', text: `${longDay(day)}, for ${people}`, code: booked ? 'MOD 1882 04' : 'Not booked yet' },
    { id: 'friend', title: 'Friend of the museum', mark: 'Until May', color: '#4a2026', text: 'You and one other, every day', code: 'NA 0412' },
    { id: 'locker', title: 'Locker', mark: '17', color: '#23413a', text: 'On the left, behind the lift', code: '4 8 2 1' },
  ]
  return (
    <div ref={root}>
      <section className="md-route" data-live="" data-tone="dark" aria-label="Your route">
        <div className="md-slices">
          {works.map((w) => (
            <button key={w.id} type="button" onClick={() => go('work', w.id)} aria-label={`${clock(w.hour)}, ${w.title}, by ${w.artist}`} data-seen={seen.includes(w.id) ? '' : undefined}>
              <Painting work={w} alt="" />
              <span>{clock(w.hour)}</span>
            </button>
          ))}
        </div>
        <Tone is="dark">
          <div className="md-route-name">
            <h1>
              <Part is="glass-edit">
                <GlassEdit label="Name of your visit" value={name || `${day.toLocaleDateString('en-GB', { weekday: 'long' })} with Mei`} onChange={setName} maxLength={28} />
              </Part>
            </h1>
            <p>
              {longDay(day)}, from {clock(hour)}. {booked ? 'Your ticket is ready.' : 'You have no ticket yet.'}
            </p>
            {!booked && (
              <GlassButton tone="strong" onClick={() => go('tickets')}>
                Tickets
              </GlassButton>
            )}
          </div>
          <div className="md-route-list">
            <Part is="glass-sortable">
              {works.length ? (
                <GlassSortable label="Your route" items={works.map((w) => ({ id: w.id, title: w.title, detail: `${roomOf(w).title} room` }))} onChange={(items) => reorder(items.map((i) => i.id))} />
              ) : (
                <GlassPane radius={26} className="md-empty">
                  <p>Your route is empty.</p>
                  <GlassButton onClick={() => go('works')}>Choose paintings</GlassButton>
                </GlassPane>
              )}
            </Part>
          </div>
        </Tone>
      </section>

      <section className="md-band">
        <h2>{works.length ? `Out again at ${clock(ends / 60)}` : 'Your time'}</h2>
        <div className="md-plan">
          <div>
            <Part is="glass-date-reel">
              <GlassDateReel
                label="When you come"
                mode="both"
                minuteStep={30}
                min={inDays(0)}
                max={inDays(120)}
                value={arrival}
                locale="en-GB"
                onChange={(to) => {
                  setOwn({})
                  setDay(new Date(to.getFullYear(), to.getMonth(), to.getDate()))
                  setHour(Math.min(closes(to) - 1, Math.max(9, to.getHours() + to.getMinutes() / 60)))
                }}
              />
            </Part>
            <Part is="glass-checklist">
              <GlassChecklist label="Before you leave home" tasks={tasks} onChange={(id, done) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done } : t)))} finished="You can go" />
            </Part>
          </div>
          <Part is="glass-timeline">
            <GlassTimeline
              label="In the rooms"
              events={events}
              onChange={(all) => {
                setOwn(Object.fromEntries(all.map((e) => [e.id, { start: e.start, end: e.end }])))
                setRoute([...all].sort((a, b) => a.start - b.start).map((e) => e.id))
              }}
              onOpen={(e) => setSeen(seen.includes(e.id) ? seen.filter((s) => s !== e.id) : [...seen, e.id])}
              from={Math.max(0, Math.floor(hour))}
              to={Math.min(24, Math.max(Math.floor(hour) + 4, Math.ceil(ends / 60) + 1))}
              step={5}
              locale="en-GB"
              hour={128}
            />
          </Part>
          <div>
            <GlassPane radius={26} className="md-seen">
              <Part is="glass-progress">
                <GlassProgress label="Seen so far" value={seen.filter((s) => route.includes(s)).length} max={Math.max(1, works.length)} format={(v) => `${v} of ${works.length}`} />
              </Part>
              <p>Press a painting in the plan when you have seen it.</p>
            </GlassPane>
            <Part is="glass-tree">
              <GlassTree label="Where everything is" items={TREE} selected={place} onSelect={setPlace} open={['ground', 'noon']} />
            </Part>
            {spot && (
              <button type="button" className="md-spotted" onClick={() => go('work', spot.id)}>
                <img src={pictureOf(spot.id, true)} alt="" />
                <span>
                  <strong>{spot.title}</strong>
                  {roomOf(spot).title} room, {FLOORS.find((f) => f.rooms.includes(roomOf(spot).id))!.label.toLowerCase()}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="md-band md-more" data-live="" data-tone="dark">
        <Tone is="dark">
          <div>
            <h2>Room for one more?</h2>
            <p>Push a painting to the right and it goes on your route. To the left, and we will not ask again.</p>
          </div>
          <Part is="glass-deck">
            <GlassDeck
              label="Paintings you do not have yet"
              cards={deck}
              left="Not now"
              right="On my route"
              onDecide={(w, side) => {
                if (side === 'right' && !route.includes(w.id)) keep(w.id)
              }}
              onUndo={(w) => route.includes(w.id) && keep(w.id)}
              empty="That is all we would add"
            >
              {(w) => (
                <div className="md-dealt">
                  <img src={pictureOf(w.id, true)} alt="" draggable={false} />
                  <strong>{w.title}</strong>
                  <span>
                    {w.artist}, {w.year}
                  </span>
                </div>
              )}
            </GlassDeck>
          </Part>
        </Tone>
      </section>

      <section className="md-band">
        <h2>In your pocket</h2>
        <div className="md-pocket">
          <Part is="glass-wallet">
            <GlassWallet label="Your cards" cards={cards}>
              {(card) => (
                <>
                  <p>{card.text}</p>
                  <strong className="md-number">{card.code}</strong>
                </>
              )}
            </GlassWallet>
          </Part>
          <div>
            <GlassPane radius={26} className="md-letters" role="region" aria-label="Messages">
              {letters.map((letter) => (
                <Part key={letter.id} is="glass-swipe">
                  <GlassSwipe
                    start={[{ id: 'later', label: 'Later', icon: icon('later'), onPress: () => toast('We will show it again this evening') }]}
                    end={[{ id: 'delete', label: 'Delete', tone: 'danger', icon: icon('trash'), onPress: () => setLetters(letters.filter((l) => l.id !== letter.id)) }]}
                  >
                    <div className="md-letter">
                      <strong>{letter.from}</strong>
                      <span>{letter.text}</span>
                    </div>
                  </GlassSwipe>
                </Part>
              ))}
              {!letters.length && <GlassButton onClick={() => setLetters(LETTERS)}>Bring the messages back</GlassButton>}
            </GlassPane>
            <Part is="glass-stack">
              <GlassStack label="Earlier visits" items={PAST}>
                {(visit) => (
                  <>
                    <strong className="md-past">
                      {visit.name} <span>{visit.when}</span>
                    </strong>
                    <p>{visit.text}</p>
                  </>
                )}
              </GlassStack>
            </Part>
            <Part is="glass-hold">
              <GlassHold
                danger
                disabled={!booked}
                done="Given back"
                onHold={() => {
                  setBooked(false)
                  toast('Your ticket is given back', { action: { label: 'Undo', onPress: () => setBooked(true) } })
                }}
              >
                {booked ? 'Hold to give your ticket back' : 'No ticket to give back'}
              </GlassHold>
            </Part>
          </div>
        </div>
      </section>

      <section className="md-book" data-live="" data-tone="dark">
        <div className="md-book-wall">
          <Painting work={workOf('lilies')} loading="lazy" data-dim="#0b0c0e66" />
        </div>
        <Tone is="dark">
          <div className="md-book-in">
            <h2>The guest book</h2>
            <div className="md-book-tools">
              <Part is="glass-toolbar">
                <GlassToolbar
                  label="Your words"
                  groups={[
                    [
                      { id: 'bold', label: 'Bold', icon: icon('bold'), onPress: mark('**') },
                      { id: 'italic', label: 'Italic', icon: icon('italic'), onPress: mark('_') },
                    ],
                  ]}
                />
              </Part>
              <GlassPane radius={20} className="md-stars">
                <Part is="glass-rating">
                  <GlassRating label="Your day" value={stars} onChange={setStars} words={['Not for me', 'So so', 'Good', 'Very good', 'I will be back']} />
                </Part>
              </GlassPane>
            </div>
            <Part is="glass-split">
              <GlassSplit label="Resize the page" stacked={narrow} key={String(narrow)} start={48} min={30} max={70} style={{ height: narrow ? 440 : 290 }}>
                <div ref={field} className="md-write">
                  <Part is="glass-textarea">
                    <GlassTextarea label="Write something" value={words} onChange={(e) => (setWords(e.target.value), setLeft(false))} rows={5} maxLength={240} />
                  </Part>
                </div>
                <div className="md-page-read">{shown(words)}</div>
              </GlassSplit>
            </Part>
            <div className="md-book-end">
              <GlassButton
                tone="strong"
                disabled={!words.trim() || left}
                onClick={() => {
                  setLeft(true)
                  toast('It is in the book', { detail: 'Only on this page, and only until you leave it.' })
                }}
              >
                {left ? 'It is in the book' : 'Leave it in the book'}
              </GlassButton>
              <figure>
                <blockquote>My son is six. He sat in front of the fire for half an hour and then asked if everybody got out.</blockquote>
                <figcaption>Farah, last Sunday</figcaption>
                <Part is="glass-reactions">
                  <GlassReactions
                    label="Answers to Farah"
                    value={felt}
                    onChange={setFelt}
                    options={[
                      { id: 'warm', label: 'Lovely', sign: icon('sun', 18), count: 23 },
                      { id: 'keep', label: 'I will remember this', sign: icon('keep', 18), count: 9 },
                      { id: 'tear', label: 'It moved me', sign: icon('drop', 18), count: 14 },
                    ]}
                  />
                </Part>
              </figure>
            </div>
          </div>
        </Tone>
      </section>
    </div>
  )
}
