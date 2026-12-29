import { useEffect, useMemo, useRef, useState } from 'react'

import { GlassAccordion } from '@/components/neoteric/glass-accordion'
import { GlassAlert } from '@/components/neoteric/glass-alert'
import { GlassAvatars } from '@/components/neoteric/glass-avatars'
import { GlassBadge } from '@/components/neoteric/glass-badge'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCarousel } from '@/components/neoteric/glass-carousel'
import { GlassChat, type ChatMessage } from '@/components/neoteric/glass-chat'
import { GlassCombobox } from '@/components/neoteric/glass-combobox'
import { GlassCompare } from '@/components/neoteric/glass-compare'
import { GlassCountdown } from '@/components/neoteric/glass-countdown'
import { GlassCoverflow } from '@/components/neoteric/glass-coverflow'
import { GlassDates } from '@/components/neoteric/glass-dates'
import { GlassGauge } from '@/components/neoteric/glass-gauge'
import { GlassHover } from '@/components/neoteric/glass-hover'
import { GlassLoupe } from '@/components/neoteric/glass-loupe'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPopover } from '@/components/neoteric/glass-popover'
import { GlassQuantity } from '@/components/neoteric/glass-quantity'
import { GlassRating } from '@/components/neoteric/glass-rating'
import { GlassTilt } from '@/components/neoteric/glass-tilt'
import { toast } from '@/components/neoteric/glass-toast'

import { BEACHES, beachOf, PEOPLE, Picture, PLACES } from './data'
import { datesOf, inDays, Part, Section, useSite } from './site'

const CITIES = ['Ipoh', 'Johor Bahru', 'Kuala Lumpur', 'Kuantan', 'Melaka', 'Penang', 'Singapore'].map((label) => ({ value: label, label }))

// Written beforehand. In a real app the words come from your own server.
const ANSWERS: [RegExp, string][] = [
  [/ferry|boat|leave|sail/i, 'The first ferry leaves Mersing at 7:00 and the last one at 16:30. Be at the jetty 45 minutes before, because the times move with the tide.'],
  [/child|kid|family/i, 'Yes. The Reef cabin and the Kampung house are the easiest with children: shallow water, a big table, and someone who cooks.'],
  [/pack|bring/i, 'Pack light, the jetties are long. A dry bag, sunscreen that spares the reef, cash, and a torch for the walk back from dinner.'],
]
const OTHER = 'I am only a demo, so I know about boats, packing and children. The guests’ words above are made up as well!'

function Help() {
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
      label="Ask Selat"
      messages={messages}
      busy={busy}
      onStop={stop}
      onSend={(text) => answer([...messages, { id: `me-${messages.length}`, from: 'me', text }])}
      onRetry={() => answer(messages.slice(0, -1))}
      welcome={<strong style={{ fontSize: 22 }}>What would you like to know?</strong>}
      suggestions={['When does the ferry leave?', 'Is it good with children?', 'What should I pack?']}
      placeholder="Ask about the island"
    />
  )
}

export default function Home() {
  const site = useSite()
  const { beach, setBeach, stay, setStay, guests, setGuests, go } = site
  const [city, setCity] = useState<string | null>('Kuala Lumpur')
  const [warned, setWarned] = useState(true)
  const boat = useMemo(() => {
    const next = inDays(1)
    next.setHours(10, 30)
    return next
  }, [])
  const here = beachOf(beach)
  const many = guests.adults + guests.children
  const count = PLACES.filter((p) => p.beach === beach).length
  return (
    <>
      <section className="sc-hero" aria-labelledby="hero-title">
        <div className="sc-hero-words">
          <Part is="glass-badge">
            <GlassBadge dot="live">Boats sail today</GlassBadge>
          </Part>
          <h1 id="hero-title">Leave the road behind</h1>
          <p>Small places to stay on five beaches of Tioman, and the boat that takes you there.</p>
          <Part is="glass-pane">
            <GlassPane radius={28} className="sc-booking">
              <Part is="glass-combobox">
                <GlassCombobox label="You start in" options={CITIES} value={city} onChange={setCity} empty="We have no bus from there" />
              </Part>
              <Part is="glass-popover">
                <GlassPopover label={`${many} ${many === 1 ? 'guest' : 'guests'}`} title="Who comes along" width={300}>
                  {(close) => (
                    <div className="sc-rows">
                      {(['adults', 'children'] as const).map((who) => (
                        <div key={who} className="sc-row">
                          <span>
                            <strong>{who === 'adults' ? 'Adults' : 'Children'}</strong>
                            <small>{who === 'adults' ? 'From 13 years' : 'They sail for half'}</small>
                          </span>
                          <Part is="glass-quantity">
                            <GlassQuantity label="Add" name={who} value={guests[who]} onChange={(n) => setGuests({ ...guests, [who]: who === 'adults' ? Math.max(1, n) : n })} max={8} />
                          </Part>
                        </div>
                      ))}
                      <GlassButton tone="strong" onClick={close}>
                        Done
                      </GlassButton>
                    </div>
                  )}
                </GlassPopover>
              </Part>
              <Part is="glass-button">
                <GlassButton tone="strong" onClick={() => go('stays')}>
                  Find a place
                </GlassButton>
              </Part>
            </GlassPane>
          </Part>
          <p className="sc-small">
            {datesOf(stay)}
            {city && `, from ${city}`}
          </p>
        </div>
        <Part is="glass-dates">
          <GlassDates label="Your stay" value={stay} onChange={setStay} min={inDays(0)} max={inDays(330)} locale="en-GB" className="sc-solid" />
        </Part>
      </section>

      <Section id="beaches" title="Five beaches" text="Throw them along. The light of the whole site follows.">
        <div className="sc-beaches">
          <Part is="glass-coverflow">
            <GlassCoverflow label="Beaches" value={BEACHES.findIndex((b) => b.id === beach)} onChange={(i) => setBeach(BEACHES[i].id)} onOpen={() => go('stays')} covers={BEACHES.map((b) => ({ id: b.id, title: b.title, detail: b.detail, picture: <Picture beach={b.id} /> }))} />
          </Part>
          <GlassPane radius={26} className="sc-card">
            <h3>{here.title}</h3>
            <p>{here.text}</p>
            <div>
              From here people also go to{' '}
              {BEACHES.filter((b) => b.id !== beach)
                .slice(0, 2)
                .map((b, i) => (
                  <span key={b.id}>
                    {i > 0 && ' and '}
                    <Part is="glass-hover">
                      <GlassHover
                        label={`About ${b.title}`}
                        card={
                          <span className="sc-peek">
                            <Picture beach={b.id} />
                            <strong>{b.title}</strong>
                            <span>{b.text}</span>
                          </span>
                        }
                      >
                        <button type="button" className="sc-link" onClick={() => setBeach(b.id)}>
                          {b.title}
                        </button>
                      </GlassHover>
                    </Part>
                  </span>
                ))}
              .
            </div>
            <GlassButton onClick={() => go('stays')}>
              {count} places in {here.title}
            </GlassButton>
          </GlassPane>
        </div>
      </Section>

      <Section title="At the jetty in Mersing" text="What the captain sees this morning.">
        <div className="sc-trio">
          <Part is="glass-gauge">
            <GlassGauge
              label="Wind"
              value={14}
              max={40}
              format={(v) => `${v} kn`}
              zones={[
                { to: 16, label: 'Boats go', tone: 'good' },
                { to: 27, label: 'Rough', tone: 'warning' },
                { to: 40, label: 'No boats', tone: 'critical' },
              ]}
            />
          </Part>
          <div className="sc-stack">
            <Part is="glass-countdown">
              <GlassCountdown label="Until tomorrow’s ferry" to={boat} done="All aboard" />
            </Part>
            <Part is="glass-alert">
              {warned ? (
                <GlassAlert kind="warning" title="Rain after three" action={{ label: 'Remind me', onPress: () => toast('We remind you at two o’clock') }} onClose={() => setWarned(false)}>
                  It clears before dinner. Keep the camera in a dry bag.
                </GlassAlert>
              ) : (
                <GlassAlert kind="success" title="Nothing else to watch out for" />
              )}
            </Part>
          </div>
        </div>
      </Section>

      <Section title="The island, up close" text="Pull the lens over the small notes, or drag from day into night.">
        <div className="sc-pair">
          <Part is="glass-loupe">
            <GlassLoupe src="/pictures/island-day.svg" alt="A sketch map of Pulau Tioman with very small notes on it" zoom={3} start={{ x: 0.52, y: 0.527 }} />
          </Part>
          <Part is="glass-compare">
            <GlassCompare label="The island by day and by night" before={{ src: '/pictures/island-day.svg', alt: 'A sketch map of Pulau Tioman in daylight', label: 'Day' }} after={{ src: '/pictures/island-night.svg', alt: 'The same map at night, with the villages lit', label: 'Night' }} />
          </Part>
        </div>
      </Section>

      <Section title="From the guest book">
        <div className="sc-words">
          <Part is="glass-carousel">
            <GlassCarousel label="What guests wrote" names={['Aina, from Ipoh', 'Wei Ming, from Penang', 'Kavitha, from Singapore']}>
              {[
                { who: 'Nur Aina', where: 'House on stilts', stars: 5, text: 'We counted eleven turtles before breakfast. Then we stopped counting and swam.' },
                { who: 'Wei Ming', where: 'Kampung house', stars: 4.5, text: 'Mak Yah asked if I had eaten. I had. She did not care.' },
                { who: 'Kavitha Raj', where: 'Hammock house', stars: 5, text: 'No signal for four days. I read three books and forgot my password.' },
              ].map((one) => (
                <figure key={one.who} className="sc-quote">
                  <Part is="glass-rating">
                    <GlassRating label={`From ${one.who}`} value={one.stars} />
                  </Part>
                  <blockquote>{one.text}</blockquote>
                  <figcaption>
                    <strong>{one.who}</strong>, {one.where}
                  </figcaption>
                </figure>
              ))}
            </GlassCarousel>
          </Part>
          <div className="sc-club">
            <Part is="glass-tilt">
              <GlassTilt
                label="Selat Club card"
                style={{ width: 'min(330px, 78vw)' }}
                back={
                  <>
                    <strong>What it is good for</strong>
                    <p>Free kayaks before nine, and the last seat on every boat.</p>
                  </>
                }
              >
                <strong style={{ fontSize: 22 }}>Selat Club</strong>
                <span>Since 2019</span>
                <strong style={{ marginTop: 'auto', letterSpacing: '0.12em' }}>0417 2280 1906</strong>
                <span>Nur Aina</span>
              </GlassTilt>
            </Part>
            <GlassPane radius={24} className="sc-card">
              <Part is="glass-avatars">
                <GlassAvatars label="On the island now" people={PEOPLE} names max={3} />
              </Part>
              <p>are on the island now. Come twice, and the card is yours.</p>
            </GlassPane>
          </div>
        </div>
      </Section>

      <Section id="help" title="Before you ask" text="And if it is not here, ask.">
        <div className="sc-pair">
          <Part is="glass-accordion">
            <GlassAccordion
              open={['season']}
              items={[
                { id: 'season', title: 'When is the season?', body: <p>March to October. From November the monsoon brings big waves, and most places close.</p> },
                { id: 'cash', title: 'Do I need cash?', body: <p>Yes. There is one machine, in Tekek, and it likes to rest at the weekend.</p> },
                { id: 'fee', title: 'What is the marine park fee?', body: <p>RM 30 for a visitor and RM 5 for a Malaysian. You pay at the jetty, and it looks after the reef.</p> },
                { id: 'back', title: 'Can I get my money back?', body: <p>All of it until three days before. After that we move your stay instead.</p> },
              ]}
            />
          </Part>
          <Part is="glass-chat">
            <Help />
          </Part>
        </div>
      </Section>
    </>
  )
}
