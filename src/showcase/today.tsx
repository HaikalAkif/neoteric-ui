import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { GlassAccordion } from '@/components/neoteric/glass-accordion'
import { GlassAlert } from '@/components/neoteric/glass-alert'
import { GlassAvatars } from '@/components/neoteric/glass-avatars'
import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCarousel } from '@/components/neoteric/glass-carousel'
import { GlassChat, type ChatMessage } from '@/components/neoteric/glass-chat'
import { GlassCompare } from '@/components/neoteric/glass-compare'
import { GlassCountdown } from '@/components/neoteric/glass-countdown'
import { GlassHover } from '@/components/neoteric/glass-hover'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPopover } from '@/components/neoteric/glass-popover'
import { GlassRuler } from '@/components/neoteric/glass-ruler'
import { GlassTabs } from '@/components/neoteric/glass-tabs'
import { GlassTilt } from '@/components/neoteric/glass-tilt'
import { toast } from '@/components/neoteric/glass-toast'
import { useWidth } from '@/components/neoteric/use-chart'

import { clock, pictureOf, workOf } from './art'
import { FIRST } from './first'
import lamplight from './art/twilight-lamp.webp'
import { Painting, Tone, useToneAt } from './light'
import { closes, inDays, Part, useSite } from './site'

/** The hours of the page, one screen each. */
const HOURS = [5.75, 9, 12, 16, 18.25, 19.75, 23]
const GUIDES = [
  { id: 'hana', name: 'Hana Idris', status: 'here' as const },
  { id: 'jo', name: 'Jo Lim' },
  { id: 'ravi', name: 'Ravi Menon', status: 'here' as const },
]
const TOURS = [
  { id: 'light', hour: 11, title: 'How to look at light', who: 'Hana Idris', text: 'Forty minutes, four paintings. For anyone who has never been on a tour.' },
  { id: 'draw', hour: 14, title: 'Draw what you see', who: 'Jo Lim', text: 'We bring paper and pencils. Children draw better than their parents.' },
  { id: 'wheat', hour: 16, title: 'One painting, one hour', who: 'Ravi Menon', text: 'Today it is The Wheat Field. Chairs are there, and so is the storm.' },
]
const MENU: [string, string, number][] = [
  ['Asam laksa', 'Until it is gone', 16],
  ['Nasi ulam', 'Eleven herbs, chopped by hand', 18],
  ['Pineapple tart', 'Two of them', 9],
  ['Nutmeg soda', 'From Balik Pulau', 8],
]

/** One screen of the day. The next one slides over it. */
const Hour = ({ at, name, tone, work, className = '', children }: { at: number; name: string; tone: 'light' | 'dark'; work?: string; className?: string; children: ReactNode }) => (
  <section className={`md-hour ${className}`} data-live="" data-tone={tone} data-hour={at} aria-label={`${clock(at)}, ${name}`}>
    {work && <Painting work={workOf(work)} {...(at < 6 ? { tall: FIRST.tall, fetchPriority: 'high' } : { loading: 'lazy' })} />}
    <div className="md-hour-in">
      <Tone is={tone}>{children}</Tone>
    </div>
  </section>
)
const Credit = ({ id }: { id: string }) => {
  const { go } = useSite()
  const w = workOf(id)
  return (
    <button type="button" className="md-credit" onClick={() => go('work', id)}>
      <strong>{w.artist}</strong>
      <em>{w.title}</em>
      <span>{w.year}</span>
    </button>
  )
}
const Time = ({ at }: { at: number }) => (
  <p className="md-time" aria-hidden="true">
    {clock(at)}
  </p>
)

export default function Today() {
  const { go, setHour } = useSite()
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 900
  const [closed, setClosed] = useState(true)
  const today = useMemo(() => inDays(0), [])
  const next = useMemo(() => {
    // Doors open tomorrow at nine, or this morning if that is still ahead.
    const at = inDays(0)
    at.setHours(9)
    return +at > Date.now() ? at : new Date(+inDays(1) + 9 * 36e5)
  }, [])
  const open = new Date().getHours() >= 9 && new Date().getHours() < closes(today)
  // On a phone the words lie over the cliff, and need glass to be read.
  const noon = (
    <>
      <p>
        In the spring of 1882{' '}
        <Part is="glass-hover">
          <GlassHover
            label="About Claude Monet"
            card={
              <span className="md-peek">
                <img src={pictureOf('lilies', true)} alt="" />
                <strong>Claude Monet, 1840–1926</strong>
                <span>Three of his paintings hang here. The largest is more than four metres wide.</span>
              </span>
            }
          >
            <button type="button" className="md-link" onClick={() => go('works', 'noon')}>
              Claude Monet
            </button>
          </GlassHover>
        </Part>{' '}
        lived so close to this beach that the waves hit the foot of the house. Look for the bathers: they are a few thin strokes of black.
      </p>
      <GlassButton onClick={() => go('work', 'pourville')}>Go closer</GlassButton>
    </>
  )
  return (
    <div ref={root} className="md-day">
      <Hour at={HOURS[0]} name="first light" tone="dark" work="storm" className="md-first">
        <div className="md-first-top">
          <p>Twenty-six paintings, hung in the order of their light. Start at dawn, leave at midnight.</p>
          <div className="md-buttons">
            <Part is="glass-button">
              <GlassButton tone="strong" onClick={() => go('tickets')}>
                Tickets
              </GlassButton>
            </Part>
            <GlassButton onClick={() => go('works')}>See the paintings</GlassButton>
          </div>
        </div>
        <h1>
          Museum <span>of Daylight</span>
        </h1>
        <Credit id="storm" />
      </Hour>

      <Hour at={HOURS[1]} name="doors open" tone="light" work="lock" className="md-open">
        <div>
          <Time at={9} />
          <h2>Doors open</h2>
        </div>
        <Part is="glass-pane">
          <GlassPane radius={28} className="md-hours">
            <Part is="glass-badge">
              <GlassBadge dot={open ? 'live' : true}>{open ? `Open now, until ${closes(today)}:00` : 'Closed now'}</GlassBadge>
            </Part>
            <dl>
              <div>
                <dt>Every day</dt>
                <dd>9:00 to 21:00</dd>
              </div>
              <div>
                <dt>Fridays</dt>
                <dd>9:00 to 23:00</dd>
              </div>
              <div>
                <dt>Last entry</dt>
                <dd>45 minutes before</dd>
              </div>
            </dl>
            <address>
              Pengkalan Weld 12
              <br />
              George Town, Penang
            </address>
          </GlassPane>
        </Part>
        <div className="md-side">
          <Part is="glass-countdown">
            <GlassCountdown label="Until the doors open again" to={next} done="Come in" />
          </Part>
          {closed && (
            <Part is="glass-alert">
              <GlassAlert title="Water Lilies comes back on Tuesday" action={{ label: 'Tell me', onPress: () => toast('We will write to you on Tuesday') }} onClose={() => setClosed(false)}>
                It is away for cleaning. We left its wall empty, all four metres of it.
              </GlassAlert>
            </Part>
          )}
        </div>
        <Credit id="lock" />
      </Hour>

      <Hour at={HOURS[2]} name="noon" tone="light" work="pourville" className="md-noon">
        <Time at={12} />
        <div className="md-noon-words">
          <h2>No shadows</h2>
          {narrow ? (
            <GlassPane radius={24} className="md-noon-card">
              {noon}
            </GlassPane>
          ) : (
            noon
          )}
        </div>
        <Credit id="pourville" />
      </Hour>

      <Hour at={HOURS[3]} name="tours" tone="dark" work="wheat" className="md-tours">
        <Time at={16} />
        <h2>Somebody to look with</h2>
        <div className="md-tours-in">
          <Part is="glass-carousel">
            <GlassCarousel label="Tours today" names={TOURS.map((t) => `${clock(t.hour)}, ${t.title}`)}>
              {TOURS.map((t) => (
                <article key={t.id} className="md-tour">
                  <p>
                    {clock(t.hour)} <span>with {t.who}</span>
                  </p>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <GlassButton
                    onClick={() => {
                      setHour(t.hour)
                      go('tickets')
                    }}
                  >
                    Come at {clock(t.hour)}
                  </GlassButton>
                </article>
              ))}
            </GlassCarousel>
          </Part>
          <div className="md-guides">
            <Part is="glass-avatars">
              <GlassAvatars label="Guides today" people={GUIDES} size={40} />
            </Part>
            <p>Hana, Jo and Ravi are in the rooms all day. Ask them anything.</p>
          </div>
        </div>
        <Credit id="wheat" />
      </Hour>

      <Hour at={HOURS[4]} name="the terrace" tone="dark" work="florence" className="md-terrace">
        <Time at={18.25} />
        <div className="md-terrace-words">
          <h2>The terrace faces west</h2>
          <p>The sun goes down a little after seven. Tables by the rail go first, and you do not need a ticket to sit down.</p>
          <Part is="glass-popover">
            <GlassPopover label="What there is to eat" title="From the kitchen" width={320} tone="strong">
              <ul className="md-menu">
                {MENU.map(([dish, note, price]) => (
                  <li key={dish}>
                    <strong>{dish}</strong>
                    <span>{note}</span>
                    <b>{price}</b>
                  </li>
                ))}
              </ul>
            </GlassPopover>
          </Part>
        </div>
        <Credit id="florence" />
      </Hour>

      <Hour at={HOURS[5]} name="the lamps go out" tone="dark" className="md-lamps">
        <div>
          <Time at={19.75} />
          <h2>On Fridays the lamps go out</h2>
          <p>At a quarter to eight we switch off the evening room. Church painted this by daylight, and for an hour you see it as the day leaves it.</p>
        </div>
        <Part is="glass-compare">
          <GlassCompare
            label="Twilight in the Wilderness, with the lamps on and off"
            start={58}
            before={{ src: pictureOf('twilight'), alt: 'Twilight in the Wilderness by Frederic Edwin Church: a red and yellow evening sky over dark hills and a lake', label: 'Lamps on' }}
            after={{ src: lamplight, alt: 'The same painting in a dark room, where only the yellow of the horizon is left', label: 'Lamps off' }}
          />
        </Part>
        <Credit id="twilight" />
      </Hour>

      <section className="md-night" data-tone="dark" data-hour={HOURS[6]} aria-label="23:00, closed">
        <div className="md-night-sky">
          <Painting work={workOf('judith')} loading="lazy" />
        </div>
        <Tone is="dark">
          <div className="md-night-in">
            <Time at={23} />
            <h2>Good night</h2>
            <p>We open when it is light again. Until then, here is what people ask.</p>
            <div className="md-night-ask">
              <Part is="glass-accordion">
                <GlassAccordion
                  open={['photo']}
                  items={[
                    { id: 'photo', title: 'May I take pictures?', body: <p>Yes, of everything, without a flash. All the paintings are free to use, even in your own work.</p> },
                    { id: 'bag', title: 'Where does my bag go?', body: <p>Into a locker by the door, if it is larger than a sheet of A4. Lockers are free.</p> },
                    { id: 'chair', title: 'Is there a lift, or a wheelchair?', body: <p>Both. Every room is on the lift, and three wheelchairs wait at the desk. You need not book one.</p> },
                    { id: 'kids', title: 'Is it any good with children?', body: <p>Under 12 they come in free. Ask for the torch game: it takes them through all five rooms.</p> },
                  ]}
                />
              </Part>
              <Part is="glass-chat">
                <Ask />
              </Part>
            </div>
            <div className="md-night-end">
              <div>
                <h3>How to find us</h3>
                <Part is="glass-tabs">
                  <GlassTabs
                    label="How to find us"
                    tabs={[
                      { id: 'ferry', label: 'Ferry', panel: <p>From Butterworth it takes a quarter of an hour. Turn left at the pier, and walk for six minutes along the water.</p> },
                      { id: 'bus', label: 'Bus', panel: <p>Every line that ends at the jetty terminal stops 300 metres from the door.</p> },
                      { id: 'car', label: 'Car', panel: <p>There is parking behind the clan jetties. It is full by eleven at weekends.</p> },
                    ]}
                  />
                </Part>
              </div>
              <Part is="glass-tilt">
                <GlassTilt
                  label="A friend’s card"
                  style={{ width: 'min(330px, 100%)' }}
                  back={
                    <>
                      <strong>What it opens</strong>
                      <p>Every day of the year, for you and one other. And the Friday hour, before anybody else.</p>
                    </>
                  }
                >
                  <strong style={{ fontSize: 20 }}>Friend of the museum</strong>
                  <span>RM 120 a year</span>
                  <strong style={{ marginTop: 'auto' }}>Your name here</strong>
                  <span>Museum of Daylight</span>
                </GlassTilt>
              </Part>
            </div>
            <Credit id="judith" />
          </div>
        </Tone>
      </section>
      <Scrub />
    </div>
  )
}

/** The hours as a tape: it follows the page, and pulling it moves the page. */
function Scrub() {
  const own = useRef<HTMLDivElement>(null)
  const [hour, setHour] = useState(HOURS[0])
  const [past, setPast] = useState(false)
  /** Where the tape has put the page. It leads until something else scrolls: then the page leads, and the tape only follows it. */
  const led = useRef<number | null>(null)
  const lead = () => void (led.current = scrollY)
  const tone = useToneAt(-60, 'dark')
  const stops = () => {
    // A sheet that stands still does not say where it began, but all of them are equally high.
    const day = own.current!.parentElement!
    const top = day.getBoundingClientRect().top + scrollY
    const height = day.querySelector<HTMLElement>('.md-hour')!.offsetHeight
    return HOURS.map((_, i) => top + i * height)
  }
  useLayoutEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const at = stops()
      const y = scrollY
      setPast(y > at.at(-1)! - innerHeight * 0.25)
      if (led.current !== null && Math.abs(y - led.current) < 2) return
      led.current = null
      const i = Math.max(0, at.filter((top) => top <= y + 1).length - 1)
      const share = i < at.length - 1 ? (y - at[i]) / (at[i + 1] - at[i]) : 0
      setHour(Math.round((HOURS[i] + share * ((HOURS[i + 1] ?? HOURS[i]) - HOURS[i])) * 4) / 4)
    }
    const later = () => (frame ||= requestAnimationFrame(read))
    const letGo = () => void (led.current = null)
    const resized = () => {
      letGo()
      later()
    }
    read()
    addEventListener('scroll', later, { passive: true })
    addEventListener('wheel', letGo, { passive: true })
    addEventListener('resize', resized)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', later)
      removeEventListener('wheel', letGo)
      removeEventListener('resize', resized)
    }
  }, [])
  const pull = (to: number) => {
    if (led.current === null) return
    setHour(to)
    const at = stops()
    const i = Math.min(HOURS.length - 2, Math.max(0, HOURS.filter((h) => h <= to).length - 1))
    const share = Math.min(1, Math.max(0, (to - HOURS[i]) / (HOURS[i + 1] - HOURS[i])))
    scrollTo({ top: at[i] + share * (at[i + 1] - at[i]), behavior: 'instant' })
    lead()
  }
  return (
    <div ref={own} className="md-scrub" data-past={past ? '' : undefined} inert={past} onPointerDownCapture={lead} onPointerMoveCapture={(e) => e.buttons && lead()} onKeyDownCapture={lead}>
      <Part is="glass-ruler">
        <GlassRuler label="The day" value={hour} onChange={pull} min={5} max={23} step={0.25} major={4} format={clock} mark={(v) => String(Math.round(v))} appearance={tone} />
      </Part>
    </div>
  )
}

// Written beforehand. In a real app the words come from your own server.
const ANSWERS: [RegExp, string][] = [
  [/quiet|busy|crowd|calm/i, 'Tuesday and Wednesday, before eleven. On Fridays it fills up at seven, because of the hour without lamps.'],
  [/long|time/i, 'Most people stay an hour and a half. If you only have thirty minutes, see Pourville, the Pink Cloud and Twilight.'],
  [/draw|sketch|paint/i, 'Yes, in pencil. There are folding stools by the lift, and nobody will hurry you.'],
]
const OTHER = 'I only know about quiet hours, how long a visit takes, and drawing in the rooms. This is a demo, so the desk cannot call you back.'

function Ask() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const stop = () => {
    clearInterval(timer.current)
    setBusy(false)
  }
  const answer = (before: ChatMessage[]) => {
    const words = (ANSWERS.find(([asked]) => asked.test(before.at(-1)!.text))?.[1] ?? OTHER).split(/(?<=\s)/)
    const id = String(Date.now())
    let count = -10
    setMessages(before)
    setBusy(true)
    timer.current = window.setInterval(() => {
      if (++count > words.length) return stop()
      if (count > 0) setMessages([...before, { id, from: 'them', text: words.slice(0, count).join('') }])
    }, 55)
  }
  return (
    <GlassChat
      label="Ask the front desk"
      messages={messages}
      busy={busy}
      onStop={stop}
      onSend={(text) => answer([...messages, { id: `me-${messages.length}`, from: 'me', text }])}
      onRetry={() => answer(messages.slice(0, -1))}
      welcome={<strong className="md-chat-title">Ask the front desk</strong>}
      suggestions={['When is it quiet?', 'How long does it take?', 'May I draw in the rooms?']}
      placeholder="Your question"
    />
  )
}
