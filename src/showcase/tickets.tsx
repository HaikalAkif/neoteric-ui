import { useEffect, useRef, useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCalendar } from '@/components/neoteric/glass-calendar'
import { GlassCode } from '@/components/neoteric/glass-code'
import { GlassCombobox } from '@/components/neoteric/glass-combobox'
import { GlassConfirm } from '@/components/neoteric/glass-confirm'
import { GlassDialog } from '@/components/neoteric/glass-dialog'
import { GlassDrop } from '@/components/neoteric/glass-drop'
import { GlassForm } from '@/components/neoteric/glass-form'
import { GlassInput } from '@/components/neoteric/glass-input'
import { GlassMoney } from '@/components/neoteric/glass-money'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPassword } from '@/components/neoteric/glass-password'
import { GlassReel } from '@/components/neoteric/glass-reel'
import { GlassSlide } from '@/components/neoteric/glass-slide'
import { GlassStepper } from '@/components/neoteric/glass-stepper'
import { GlassSteps } from '@/components/neoteric/glass-steps'
import { GlassSwitch } from '@/components/neoteric/glass-switch'
import { GlassTicket } from '@/components/neoteric/glass-ticket'
import { toast } from '@/components/neoteric/glass-toast'

import { clock, workAt, type Work } from './art'
import { Painting, Tone } from './light'
import { closes, inDays, longDay, Part, PRICES, rm, useSite, wait } from './site'

const STEPS = [
  { id: 'when', label: 'When' },
  { id: 'who', label: 'Who' },
  { id: 'you', label: 'You' },
  { id: 'pay', label: 'Pay' },
]
const FROM = ['George Town', 'Bayan Lepas', 'Balik Pulau', 'Butterworth', 'Ipoh', 'Kuala Lumpur', 'Johor Bahru', 'Singapore', 'Hat Yai', 'Medan', 'Further away'].map((v) => ({ value: v, label: v }))
const RULES = [
  { label: '10 characters or more', test: (v: string) => v.length >= 10 },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
]
const AUDIO = 8
const CODE = '246810'

/** Really makes a file for the calendar. */
function calendarFile(day: Date, hour: number) {
  const two = (n: number) => String(n).padStart(2, '0')
  const at = (h: number) => `${day.getFullYear()}${two(day.getMonth() + 1)}${two(day.getDate())}T${two(Math.floor(h))}${two(Math.round((h % 1) * 60))}00`
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  const text = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Neoteric UI//Showcase//EN',
    'BEGIN:VEVENT',
    `UID:${at(hour)}@showcase`,
    `DTSTAMP:${now}`,
    `DTSTART:${at(hour)}`,
    `DTEND:${at(hour + 1.5)}`,
    'SUMMARY:Museum of Daylight',
    'DESCRIPTION:An invented museum\\, from the showcase of Neoteric UI',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }))
  link.download = 'museum-of-daylight.ics'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

/** The painting of an hour. The next one comes up through the one before. */
function Changing({ work }: { work: Work }) {
  const [both, setBoth] = useState([work])
  useEffect(() => setBoth((now) => (now.at(-1) === work ? now : [now.at(-1)!, work])), [work])
  return both.map((w, i) => <Painting key={w.id} work={w} alt={i === both.length - 1 ? undefined : ''} className="md-changing" data-dim="#0b0c0e59" />)
}

export default function Tickets() {
  const { day, setDay, hour, setHour, guests, setGuests, booked, setBooked, go, work: _, ...site } = useSite()
  const [at, setAt] = useState(booked ? STEPS.length : 0)
  const [from, setFrom] = useState<string | null>(null)
  const [audio, setAudio] = useState(false)
  const [cards, setCards] = useState<File[]>([])
  const [who, setWho] = useState<Record<string, string>>({})
  const [secret, setSecret] = useState('')
  const [gift, setGift] = useState<number | null>(null)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [asks, setAsks] = useState(false)
  const [torn, setTorn] = useState(false)
  const right = useRef<HTMLDivElement>(null)

  const last = closes(day) - 1
  const hours = Array.from({ length: (last - 9) * 2 + 1 }, (_, i) => 9 + i / 2)
  // Only Fridays are open late.
  const comes = Math.min(hour, last)
  const work = workAt(comes)
  const people = guests.adult + guests.student + guests.child
  const less = code === CODE
  const lines: [string, number][] = [
    [`${guests.adult} ${guests.adult === 1 ? 'adult' : 'adults'}`, guests.adult * PRICES.adult],
    ...(guests.student ? ([[`${guests.student} ${guests.student === 1 ? 'student' : 'students'}`, guests.student * PRICES.student]] as [string, number][]) : []),
    ...(guests.child ? ([[`${guests.child} under 12`, 0]] as [string, number][]) : []),
    ...(audio ? ([['Audio guide', AUDIO * people]] as [string, number][]) : []),
    ...(gift ? ([['For the roof', gift]] as [string, number][]) : []),
    ...(less ? ([['From a friend', -10]] as [string, number][]) : []),
  ]
  const total = lines.reduce((sum, [, v]) => sum + v, 0)
  const to = (step: number) => {
    // Some steps take a moment, and the visitor may have gone to another page.
    if (!right.current) return
    setAt(step)
    const top = right.current.getBoundingClientRect().top + scrollY - 100
    if (scrollY > top) scrollTo({ top, behavior: 'instant' })
  }
  const on = () => to(at + 1)
  const next = (
    <GlassButton tone="strong" className="md-on" onClick={on}>
      Go on
    </GlassButton>
  )
  const title = ['When will you come?', 'Who is coming?', 'What is your name?', 'Nearly there', 'See you there'][at]

  return (
    <Tone is="dark">
      <div className="md-tickets" data-tone="dark">
        <section className="md-tickets-wall" data-live="" aria-label="Your ticket so far">
          <Changing work={work} />
          <div className="md-bill">
            <p className="md-time">{clock(comes)}</p>
            <p className="md-bill-day">{longDay(day)}</p>
            <dl>
              {lines.map(([label, v]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{v < 0 ? `− ${rm(-v)}` : v ? rm(v) : 'Free'}</dd>
                </div>
              ))}
              <div>
                <dt>Together</dt>
                <dd aria-live="polite">{rm(total)}</dd>
              </div>
            </dl>
            <button type="button" className="md-credit" onClick={() => go('work', work.id)}>
              <strong>{work.artist}</strong>
              <em>{work.title}</em>
              <span>The light at {clock(work.hour)}</span>
            </button>
          </div>
        </section>

        <div ref={right} className="md-tickets-steps">
          <Part is="glass-steps">
            <GlassSteps label="Your tickets" steps={STEPS} at={at} onGo={booked ? undefined : to} />
          </Part>
          <h1>{title}</h1>
          <div key={at} className="md-step">
            {at === 0 && (
              <>
                <div className="md-when">
                  <Part is="glass-calendar">
                    <GlassCalendar label="Day" value={day} onChange={setDay} min={inDays(0)} max={inDays(120)} />
                  </Part>
                  <Part is="glass-reel">
                    <GlassReel label="Hour" wheels={[{ label: 'Hour', value: String(comes), onChange: (v) => setHour(+v), options: hours.map((h) => ({ value: String(h), label: clock(h) })) }]} />
                  </Part>
                </div>
                <p>
                  {closes(day) === 23 ? 'It is a Friday: open until 23:00, and at 19:45 the lamps go out.' : 'We close at 21:00.'} Come any time in the half hour after {clock(comes)}, and stay as long as you like.
                </p>
                {next}
              </>
            )}
            {at === 1 && (
              <>
                <GlassPane radius={26} className="md-card-list">
                  <Part is="glass-stepper">
                    <GlassStepper label={`Adults, ${rm(PRICES.adult)}`} value={guests.adult} onChange={(adult) => setGuests({ ...guests, adult })} min={1} max={9} />
                  </Part>
                  <GlassStepper label={`Students, ${rm(PRICES.student)}`} value={guests.student} onChange={(student) => setGuests({ ...guests, student })} max={9} />
                  <GlassStepper label="Under 12, free" value={guests.child} onChange={(child) => setGuests({ ...guests, child })} max={9} />
                  <Part is="glass-switch">
                    <GlassSwitch label={`Audio guides, ${rm(AUDIO)} each`} checked={audio} onChange={setAudio} />
                  </Part>
                </GlassPane>
                <Part is="glass-drop">
                  <GlassDrop
                    label="Student cards"
                    hint={guests.student ? 'A photo of each, up to 5 MB. Or show them at the door.' : 'Only if a student comes with you.'}
                    accept="image/*"
                    maxSize={5e6}
                    multiple
                    files={cards}
                    onChange={setCards}
                    disabled={!guests.student}
                  />
                </Part>
                <Part is="glass-combobox">
                  <GlassCombobox label="Where you come from" options={FROM} value={from} onChange={setFrom} placeholder="A town" hint="We ask, because it decides which languages we print." />
                </Part>
                {next}
              </>
            )}
            {at === 2 && (
              <>
                <Part is="glass-form">
                  <GlassForm
                    title="For the ticket"
                    detail="Write anything. It stays on this page."
                    start={who}
                    fields={[
                      { name: 'name', label: 'Name', required: true, autoComplete: 'off' },
                      { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'off', placeholder: 'name@example.com' },
                      { name: 'need', label: 'Something we can prepare', type: 'textarea', maxLength: 160, placeholder: 'A wheelchair, a folding stool' },
                    ]}
                    onSend={async (values) => {
                      await wait(700)
                      setWho(values)
                      setTimeout(on, 700)
                    }}
                    send="Go on"
                    sent="Thank you"
                  />
                </Part>
                <Part is="glass-password">
                  <GlassPassword label="A password, if you want an account" value={secret} onChange={setSecret} rules={RULES} autoComplete="off" hint="Only to try the field. Do not use a real one." />
                </Part>
              </>
            )}
            {at === 3 && (
              <>
                <Part is="glass-input">
                  <GlassInput label="Name on the ticket" value={name} placeholder={who.name || 'As it is said out loud'} onChange={(e) => setName(e.target.value)} />
                </Part>
                <Part is="glass-money">
                  <GlassMoney label="Something for the roof" value={gift} onChange={setGift} currency="MYR" locale="en-MY" hint="It is made of glass and 94 years old. It leaks." />
                </Part>
                <Part is="glass-code">
                  <GlassCode label="A code from a friend" value={code} onChange={setCode} hint={less ? 'RM 10 less' : `Try ${CODE}`} error={code.length === 6 && !less ? 'We do not know this one' : undefined} />
                </Part>
                <Part is="glass-slide">
                  <GlassSlide
                    done="Done"
                    onConfirm={() => {
                      setHour(comes)
                      setBooked(true)
                      toast('Your ticket is ready', { detail: 'Nothing was charged: the museum is invented.' })
                      setTimeout(on, 900)
                    }}
                  >
                    Slide to pay {rm(total)}
                  </GlassSlide>
                </Part>
                <p>
                  Nothing is charged.{' '}
                  <button type="button" className="md-link" onClick={() => setAsks(true)}>
                    What if I cannot come?
                  </button>
                </p>
              </>
            )}
            {at === 4 && (
              <>
                <Part is="glass-ticket">
                  <GlassTicket
                    label="Your ticket"
                    torn={torn}
                    onTear={() => {
                      setTorn(true)
                      toast('Come in', { action: { label: 'A new ticket', onPress: () => setTorn(false) } })
                    }}
                    stub={
                      <div>
                        <small>{people === 1 ? 'Person' : 'People'}</small>
                        <strong className="md-ticket-big">{people}</strong>
                      </div>
                    }
                  >
                    <small>Museum of Daylight</small>
                    <strong className="md-ticket-big">{clock(comes)}</strong>
                    <p>
                      {longDay(day)}
                      <br />
                      {name || who.name || 'A guest'}
                    </p>
                  </GlassTicket>
                </Part>
                <div className="md-buttons">
                  <GlassButton tone="strong" onClick={() => go('visit')}>
                    Plan your visit
                  </GlassButton>
                  <GlassButton onClick={() => calendarFile(day, comes)}>Save it to your calendar</GlassButton>
                  <Part is="glass-confirm">
                    <GlassConfirm
                      ask="Give it back?"
                      yes="Give back"
                      done="Given back"
                      onConfirm={async () => {
                        await wait(700)
                        setTimeout(() => {
                          setBooked(false)
                          setTorn(false)
                          to(0)
                        }, 1100)
                      }}
                    >
                      I cannot come
                    </GlassConfirm>
                  </Part>
                </div>
                <p>{site.route.length ? `There are ${site.route.length} paintings on your route already.` : 'Your route is still empty.'}</p>
              </>
            )}
          </div>
        </div>

        <Part is="glass-dialog">
          <GlassDialog
            open={asks}
            onClose={() => setAsks(false)}
            title="If you cannot come"
            description="Give the ticket back until the evening before, and you have your money the same day. After that, give it to somebody else: we do not check names."
          >
            <GlassButton tone="strong" onClick={() => setAsks(false)}>
              Good
            </GlassButton>
          </GlassDialog>
        </Part>
      </div>
    </Tone>
  )
}
