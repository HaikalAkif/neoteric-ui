import { useState } from 'react'

import { GlassAction } from '@/components/neoteric/glass-action'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCode } from '@/components/neoteric/glass-code'
import { GlassColor } from '@/components/neoteric/glass-color'
import { GlassDialog } from '@/components/neoteric/glass-dialog'
import { GlassDrop } from '@/components/neoteric/glass-drop'
import { GlassForm } from '@/components/neoteric/glass-form'
import { GlassInput } from '@/components/neoteric/glass-input'
import { GlassMoney } from '@/components/neoteric/glass-money'
import { GlassOptions } from '@/components/neoteric/glass-options'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPassword } from '@/components/neoteric/glass-password'
import { GlassRadio } from '@/components/neoteric/glass-radio'
import { GlassRuler } from '@/components/neoteric/glass-ruler'
import { GlassSignature } from '@/components/neoteric/glass-signature'
import { GlassSlide } from '@/components/neoteric/glass-slide'
import { GlassStepper } from '@/components/neoteric/glass-stepper'
import { GlassSteps } from '@/components/neoteric/glass-steps'
import { GlassSwitch } from '@/components/neoteric/glass-switch'
import { GlassTicket } from '@/components/neoteric/glass-ticket'
import { toast } from '@/components/neoteric/glass-toast'

import { beachOf, Picture, rm, wait } from './data'
import { BOATS, datesOf, nightsOf, Part, useSite } from './site'

const STEPS = [
  { id: 'boat', label: 'The boat', detail: 'How you get over, and how many you are.' },
  { id: 'you', label: 'You', detail: 'So that we know whom to wave at.' },
  { id: 'extras', label: 'Extras', detail: 'A kayak in your colour, and a wetsuit that fits.' },
  { id: 'pay', label: 'Pay', detail: 'Nothing is charged. This is a demo.' },
]
const RULES = [
  { label: '10 characters or more', test: (v: string) => v.length >= 10 },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
]
const FOOD = [
  { value: 'all', label: 'Everything', detail: 'Mostly fish' },
  { value: 'plants', label: 'No meat, no fish', detail: 'Mak Yah is good at this' },
  { value: 'own', label: 'I cook for myself', detail: 'There is a stove' },
]

/** Really makes a file for the calendar. */
function calendarFile(title: string, from: Date, to: Date) {
  const day = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Neoteric UI//Showcase//EN', 'BEGIN:VEVENT', `UID:${day(from)}@showcase`, `DTSTAMP:${day(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${day(from)}`, `DTEND;VALUE=DATE:${day(to)}`, `SUMMARY:${title} (a demo)`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }))
  link.download = 'selat.ics'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function Book() {
  const { place, stay, guests, setGuests, boat, setBoat, booked, setBooked, go } = useSite()
  const [at, setAt] = useState(booked ? STEPS.length : 0)
  const [who, setWho] = useState<Record<string, string>>({})
  const [kayak, setKayak] = useState('#e07a45')
  const [tall, setTall] = useState(168)
  const [food, setFood] = useState<string | null>('all')
  const [safe, setSafe] = useState(true)
  const [asks, setAsks] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [code, setCode] = useState('')
  const [tip, setTip] = useState<number | null>(10)
  const [secret, setSecret] = useState('')
  const [ticketName, setTicketName] = useState('')
  const [signed, setSigned] = useState(false)
  const [torn, setTorn] = useState(false)

  const nights = nightsOf(stay)
  const way = BOATS.find((b) => b.value === boat)!
  const less = code === '246810'
  const lines: [string, number][] = [
    [`${place.name}, ${nights} ${nights === 1 ? 'night' : 'nights'}`, place.price * nights],
    [`${way.label}, there and back`, way.price * 2 * (guests.adults + guests.children / 2)],
    ...(safe ? ([['If plans change', 24]] as [string, number][]) : []),
    ...(tip ? ([['For the crew', tip]] as [string, number][]) : []),
    ...(less ? ([['Friends of the reef', -50]] as [string, number][]) : []),
  ]
  const total = lines.reduce((sum, [, v]) => sum + v, 0)
  const on = () => {
    setAt((now) => now + 1)
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  const next = (label = 'Go on') => (
    <GlassButton tone="strong" onClick={on}>
      {label}
    </GlassButton>
  )
  const name = ticketName || who.name || 'Guest of the demo'

  const step = [
    <div key="boat" className="sc-stack">
      <Part is="glass-options">
        <GlassOptions label="How you get there" value={boat} onChange={setBoat} options={BOATS.map((b) => ({ value: b.value, label: b.label, detail: b.detail, end: `${rm(b.price)} each way` }))} />
      </Part>
      <GlassPane radius={26} className="sc-card">
        <Part is="glass-stepper">
          <GlassStepper label="Adults" value={guests.adults} onChange={(adults) => setGuests({ ...guests, adults })} min={1} max={8} />
        </Part>
        <GlassStepper label="Children, for half" value={guests.children} onChange={(children) => setGuests({ ...guests, children })} max={8} />
      </GlassPane>
      {next()}
    </div>,
    <div key="you" className="sc-stack">
      <Part is="glass-form">
        <GlassForm
          title="Who is coming?"
          detail="Write anything. It stays on this page."
          start={who}
          fields={[
            { name: 'name', label: 'Name', required: true, autoComplete: 'off' },
            { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'off', placeholder: 'name@example.com' },
            { name: 'note', label: 'Anything we should know', type: 'textarea', maxLength: 160 },
          ]}
          onSend={async (values) => {
            await wait(700)
            setWho(values)
            setTimeout(on, 700)
          }}
          send="Go on"
          sent="Nice to meet you"
        />
      </Part>
    </div>,
    <div key="extras" className="sc-stack">
      <div className="sc-pair">
        <Part is="glass-color">
          <GlassColor label="Your kayak" value={kayak} onChange={setKayak} swatches={['#e07a45', '#b5402c', '#1a6272', '#f0b98a', '#5a1a26', '#3b8f6d']} />
        </Part>
        <GlassPane radius={26} className="sc-card sc-kayak">
          <svg viewBox="0 0 320 120" role="img" aria-label="Your kayak">
            <path d="M8 66C60 38 110 34 160 34s100 4 152 32c-52 24-104 30-152 30S60 90 8 66z" fill={kayak} />
            <path d="M8 66c70 12 234 12 304 0-52 24-104 30-152 30S60 90 8 66z" opacity="0.22" />
            <ellipse cx="160" cy="58" rx="34" ry="11" fill="#10222a" />
            <path d="M84 20 236 100" stroke="#caa574" strokeWidth="5" strokeLinecap="round" />
            <path d="M68 8c12-4 26 6 28 18-12 2-28-6-28-18zM252 112c-12 4-26-6-28-18 12-2 28 6 28 18z" fill="#10222a" />
          </svg>
          <Part is="glass-radio">
            <GlassRadio label="What you eat" value={food} onChange={setFood} options={FOOD} />
          </Part>
        </GlassPane>
      </div>
      <Part is="glass-ruler">
        <GlassRuler label="How tall you are, for the wetsuit" value={tall} onChange={setTall} min={90} max={210} major={10} format={(v) => `${v} cm`} />
      </Part>
      <Part is="glass-drop">
        <GlassDrop label="Your diving licence, if you have one" hint="A picture up to 5 MB. It does not leave this page." accept="image/*" maxSize={5e6} files={files} onChange={setFiles} />
      </Part>
      <GlassPane radius={26} className="sc-card">
        <Part is="glass-switch">
          <GlassSwitch label="Money back if plans change, RM 24" checked={safe} onChange={setSafe} />
        </Part>
        <button type="button" className="sc-link" onClick={() => setAsks(true)}>
          What does it cover?
        </button>
      </GlassPane>
      {next()}
    </div>,
    <div key="pay" className="sc-stack">
      <div className="sc-pair">
        <Part is="glass-money">
          <GlassMoney label="Something for the crew" value={tip} onChange={setTip} currency="MYR" locale="en-MY" hint="They carry your bags over the sand" />
        </Part>
        <Part is="glass-input">
          <GlassInput label="Name on the ticket" value={ticketName} placeholder={who.name || 'As it should be read out'} onChange={(e) => setTicketName(e.target.value)} hint="Ahmad, or Captain Ahmad" />
        </Part>
      </div>
      <Part is="glass-code">
        <GlassCode label="A code from a friend" value={code} onChange={setCode} hint={less ? 'RM 50 less. Say thank you' : 'Try 246810'} error={code.length === 6 && !less ? 'Nobody has that one' : undefined} />
      </Part>
      <Part is="glass-password">
        <GlassPassword label="A password, if you want to find the trip again" value={secret} onChange={setSecret} rules={RULES} autoComplete="off" hint="Only to try the field. Do not use a real one" />
      </Part>
      <Part is="glass-signature">
        <GlassSignature label="Sign for the kayak" onChange={(svg) => setSigned(!!svg)} />
      </Part>
      <Part is="glass-slide">
        <GlassSlide
          key={String(signed)}
          disabled={!signed}
          done="Paid, with nothing"
          onConfirm={() => {
            setBooked(true)
            toast('Your boat is waiting', { detail: 'No money has moved: this is a demo.' })
            setTimeout(on, 900)
          }}
        >
          {signed ? `Slide to pay ${rm(total)}` : 'Sign first'}
        </GlassSlide>
      </Part>
    </div>,
    <div key="done" className="sc-stack sc-done">
      <Part is="glass-ticket">
        <GlassTicket
          label="Your ticket"
          torn={torn}
          onTear={() => {
            setTorn(true)
            toast('Welcome aboard', { action: { label: 'New ticket', onPress: () => setTorn(false) } })
          }}
          stub={
            <div>
              <small>Seats</small>
              <strong style={{ display: 'block', fontSize: 26 }}>{guests.adults + guests.children}</strong>
            </div>
          }
        >
          <small>Mersing to {beachOf(place.beach).title}</small>
          <strong style={{ display: 'block', fontSize: 26 }}>{datesOf(stay)}</strong>
          <p style={{ marginTop: 14 }}>
            {name}, by {way.label.toLowerCase()} at 10:30. Pier 2.
          </p>
        </GlassTicket>
      </Part>
      <div className="sc-buttons">
        <Part is="glass-action">
          <GlassAction
            busy="Writing it"
            done="In your calendar"
            onPress={async () => {
              await wait(900)
              if (stay.from) calendarFile(place.name, stay.from, stay.to ?? stay.from)
            }}
          >
            Save the dates
          </GlassAction>
        </Part>
        <GlassButton tone="strong" onClick={() => go('trip')}>
          Plan the days
        </GlassButton>
        <GlassButton
          onClick={() => {
            setBooked(false)
            setTorn(false)
            setAt(0)
          }}
        >
          Book another
        </GlassButton>
      </div>
    </div>,
  ][at]

  return (
    <>
      <div className="sc-title">
        <h1>{at < STEPS.length ? `Book ${place.name}` : 'You are coming!'}</h1>
        <p>
          {beachOf(place.beach).title}, {datesOf(stay)}
        </p>
      </div>
      <Part is="glass-steps">
        <GlassSteps label="Your booking" steps={STEPS} at={at} onGo={booked ? undefined : setAt} />
      </Part>
      <div className="sc-book">
        <div key={at} className="sc-step">
          {step}
        </div>
        <GlassPane radius={26} className="sc-bill" role="region" aria-label="What it costs">
          <Picture beach={place.beach} kind={place.kind} className="sc-round" />
          <h2>{place.name}</h2>
          <dl>
            {lines.map(([label, v]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{v < 0 ? `− ${rm(-v)}` : rm(v)}</dd>
              </div>
            ))}
            <div>
              <dt>In all</dt>
              <dd>{rm(total)}</dd>
            </div>
          </dl>
          {at < STEPS.length && <GlassButton onClick={() => go('stays')}>Take another place</GlassButton>}
        </GlassPane>
      </div>
      <Part is="glass-dialog">
        <GlassDialog open={asks} onClose={() => setAsks(false)} title="Money back if plans change" description="Up to a day before, for any reason, even for none. When the sea is too high for boats, you get it back without this as well.">
          <GlassButton
            onClick={() => {
              setSafe(false)
              setAsks(false)
            }}
          >
            Go without
          </GlassButton>
          <GlassButton
            tone="strong"
            onClick={() => {
              setSafe(true)
              setAsks(false)
            }}
          >
            Take it
          </GlassButton>
        </GlassDialog>
      </Part>
    </>
  )
}
