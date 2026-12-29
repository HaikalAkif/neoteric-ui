import { useLocation, useNavigate } from '@tanstack/react-router'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'

import { GlassBreadcrumbs } from '@/components/neoteric/glass-breadcrumbs'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCommand } from '@/components/neoteric/glass-command'
import type { GlassDatesValue } from '@/components/neoteric/glass-dates'
import { GlassDock } from '@/components/neoteric/glass-dock'
import { GlassHeader } from '@/components/neoteric/glass-header'
import { GlassNotifications } from '@/components/neoteric/glass-notifications'
import { GlassScene } from '@/components/neoteric/glass-scene'
import { GlassSwitcher } from '@/components/neoteric/glass-switcher'
import { GlassToaster } from '@/components/neoteric/glass-toast'
import { GlassTooltip } from '@/components/neoteric/glass-tooltip'
import { GlassUserMenu } from '@/components/neoteric/glass-user-menu'
import { GlassWindow } from '@/components/neoteric/glass-window'

import { ThemeButton } from '../site/frame'
import { switchTheme, useTheme } from '../site/theme'
import { useCoast, type Beach } from './coast'
import { BEACHES, icon, PLACES } from './data'
import { Inside, titleOf } from './inside'
import './showcase.css'
import { FIRST_PLACE, FIRST_STAY, Part, SiteContext, VIEWS, type Site, type View } from './site'
import { SHELL, USES } from './uses'

const PAGES: Record<View, ComponentType> = {
  home: lazy(() => import('./home')),
  stays: lazy(() => import('./stays')),
  book: lazy(() => import('./book')),
  trip: lazy(() => import('./trip')),
  room: lazy(() => import('./room')),
  crew: lazy(() => import('./crew')),
}
const NEWS = [
  { id: 'wind', app: 'Jetty', title: 'The 10:30 boat is on time', text: 'Wind 14 knots, and falling.', time: 'now' },
  { id: 'aina', app: 'Messages', title: 'Aina', text: 'Saved you a hammock', time: '4 min ago' },
  { id: 'turtle', app: 'Juara', title: 'Turtles tonight', text: 'The hatchery opens at eight.', time: '1 h ago' },
]
const isView = (name: string): name is View => name in VIEWS

export default function Showcase() {
  const theme = useTheme()
  const hash = useLocation({ select: (l) => l.hash })
  const move = useNavigate()
  const view: View = isView(hash) ? hash : 'home'
  const go = useCallback((to: View) => void move({ to: '.', hash: to === 'home' ? '' : to, hashScrollIntoView: false, resetScroll: false }), [move])

  const [beach, setBeach] = useState<Beach>('juara')
  const [stay, setStay] = useState<GlassDatesValue>(FIRST_STAY)
  const [guests, setGuests] = useState({ adults: 2, children: 0 })
  const [place, setPlace] = useState(FIRST_PLACE)
  const [saved, setSaved] = useState<string[]>(['stilts'])
  const [boat, setBoat] = useState('ferry')
  const [booked, setBooked] = useState(false)
  const site: Site = useMemo(
    () => ({ view, go, beach, setBeach, stay, setStay, guests, setGuests, place, setPlace, saved, toggleSaved: (id) => setSaved((now) => (now.includes(id) ? now.filter((s) => s !== id) : [...now, id])), boat, setBoat, booked, setBooked }),
    [view, go, beach, stay, guests, place, saved, boat, booked],
  )

  const [news, setNews] = useState(NEWS)
  const [reading, setReading] = useState(false)
  const [asking, setAsking] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [sea, setSea] = useState(false)
  const [inside, setInside] = useState(false)
  // The page that was open last comes first.
  const [recent, setRecent] = useState<View[]>(Object.keys(VIEWS) as View[])
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  useEffect(() => {
    setRecent((now) => [view, ...now.filter((v) => v !== view)])
    if (first.current) return void (first.current = false)
    scrollTo({ top: 0, behavior: 'instant' })
    main.current!.focus({ preventScroll: true })
  }, [view])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setAsking(true)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const Page = PAGES[view]
  const places = (Object.keys(VIEWS) as View[]).filter((v) => v !== 'book')
  const crumbs = [
    { label: 'Selat', onPress: () => go('home') },
    ...(view === 'book' ? [{ label: VIEWS.stays, onPress: () => go('stays') }] : []),
    { label: VIEWS[view], onPress: () => {} },
  ]
  return (
    <SiteContext value={site}>
      <Backdrop beach={beach} theme={theme}>
        <a className="sc-skip" href="#sc-main" onClick={(e) => (e.preventDefault(), main.current!.focus())}>
          Skip to the page
        </a>
        <aside className="sc-bar" aria-label="About this demo">
          <a href="/">Neoteric UI</a>
          <p>
            <span className="long">Selat is made up: a demo of all 100 components. Nothing is booked, paid or sent.</span>
            <span className="short">Selat is made up.</span>
            <span className="tiny">A demo</span>
          </p>
          <button type="button" aria-pressed={inside} onClick={() => setInside(!inside)}>
            Look inside
          </button>
          <ThemeButton />
        </aside>

        <div className="sc-top-room">
          <Part is="glass-header">
            <GlassHeader
              label="Selat"
              brand={
                <button type="button" className="sc-brand" onClick={() => go('home')}>
                  Selat
                </button>
              }
              here={`#${view}`}
              onGo={(href, e) => {
                e.preventDefault()
                const to = href.slice(1)
                if (to === 'sea') return setSea(true)
                if (isView(to)) return go(to)
                setBeach(to as Beach)
                go('stays')
              }}
              items={[
                { id: 'beaches', label: 'Beaches', links: BEACHES.map((b) => ({ label: b.title, href: `#${b.id}`, detail: b.detail })) },
                {
                  id: 'plan',
                  label: 'Plan',
                  links: [
                    { label: 'Your trip', href: '#trip', detail: 'Days, tasks and money' },
                    { label: 'Your room', href: '#room', detail: 'Light, music and a drink' },
                    { label: 'The sea today', href: '#sea', detail: 'Tide and wind, in a window' },
                  ],
                },
                { id: 'stays', label: 'Stays', href: '#stays' },
              ]}
              end={
                <div className="sc-end">
                  <Part is="glass-tooltip">
                    <GlassTooltip text="Go anywhere, Ctrl K" side="bottom">
                      <button type="button" className="glass-icon-button sc-ask" aria-label="Commands" onClick={() => setAsking(true)}>
                        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                          <path d="M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12zM13.500 13.500 17 17" />
                        </svg>
                      </button>
                    </GlassTooltip>
                  </Part>
                  <button type="button" className="glass-icon-button sc-bell" aria-expanded={reading} aria-label={`News, ${news.length} new`} data-some={news.length ? '' : undefined} onClick={() => setReading(!reading)}>
                    {icon('bell')}
                  </button>
                  <Part is="glass-user-menu">
                    <GlassUserMenu
                      name="Nur Aina"
                      detail="Selat Club"
                      compact
                      items={[
                        { id: 'trip', label: 'Your trip', icon: icon('trip'), onSelect: () => go('trip') },
                        { id: 'kept', label: 'Places you kept', hint: String(saved.length), icon: icon('save'), onSelect: () => go('stays') },
                        { id: 'pages', label: 'Pages you had open', icon: icon('later'), line: true, onSelect: () => setSwitching(true) },
                        { id: 'crew', label: 'For the crew', icon: icon('crew'), onSelect: () => go('crew') },
                      ]}
                    />
                  </Part>
                </div>
              }
            />
          </Part>
          {reading && (
            <div className="sc-news">
              <Part is="glass-notifications">
                {news.length ? (
                  <GlassNotifications label="News" items={news} onDismiss={(id) => setNews((now) => now.filter((n) => n.id !== id))} onClear={() => setNews([])} />
                ) : (
                  <GlassButton
                    onClick={() => {
                      setNews(NEWS)
                      setReading(false)
                    }}
                  >
                    That was all
                  </GlassButton>
                )}
              </Part>
            </div>
          )}
        </div>

        <main ref={main} id="sc-main" tabIndex={-1} className="sc-main" data-view={view}>
          {view !== 'home' && (
            <Part is="glass-breadcrumbs">
              <GlassBreadcrumbs items={crumbs} className="sc-crumbs" />
            </Part>
          )}
          <Suspense fallback={<div className="sc-wait" />}>
            <div key={view} className="sc-page">
              <Page />
            </div>
          </Suspense>
        </main>

        <footer className="sc-foot">
          <h2>This page is made with</h2>
          <ul>
            {[...USES[view], ...SHELL].map((name) => (
              <li key={name}>
                <a href={`/docs/glass-${name}`}>{titleOf(`glass-${name}`)}</a>
              </li>
            ))}
          </ul>
          <p>
            <a href="/docs">Get started with Neoteric UI</a> or see <a href="/gallery">every component</a> on its own. The island is real, and worth it. Selat, its people and its prices are not.
          </p>
        </footer>

        <nav className="sc-dock" aria-label="Pages">
          <Part is="glass-dock">
            <GlassDock label="Pages" items={places.map((v) => ({ id: v, label: VIEWS[v], icon: icon(v), active: v === view || (v === 'stays' && view === 'book'), onPress: () => go(v) }))} />
          </Part>
        </nav>
        <div className="sc-sea">
          <Part is="glass-window">
            <GlassWindow title="The sea today" open={sea} onClose={() => setSea(false)} style={{ width: 'min(300px, calc(100vw - 32px))' }}>
              <dl>
                <div>
                  <dt>High water</dt>
                  <dd>06:40 and 19:05</dd>
                </div>
                <div>
                  <dt>Wind</dt>
                  <dd>14 knots, north-east</dd>
                </div>
                <div>
                  <dt>Water</dt>
                  <dd>29°, clear to 18 m</dd>
                </div>
              </dl>
            </GlassWindow>
          </Part>
        </div>
        <Part is="glass-command">
          <GlassCommand
            open={asking}
            onClose={() => setAsking(false)}
            placeholder="A page, a place or a beach"
            commands={[
              ...(Object.keys(VIEWS) as View[]).map((v) => ({ id: v, label: VIEWS[v], group: 'Pages', run: () => go(v) })),
              ...PLACES.map((p) => ({
                id: p.id,
                label: p.name,
                group: 'Places to stay',
                words: `${p.beach} book`,
                run: () => {
                  setPlace(p)
                  setBeach(p.beach)
                  go('book')
                },
              })),
              ...BEACHES.map((b) => ({ id: `light-${b.id}`, label: `The light of ${b.title}`, group: 'Look', words: 'beach backdrop colour', run: () => setBeach(b.id) })),
              { id: 'theme', label: theme === 'dark' ? 'Turn the day on' : 'Turn the night on', group: 'Look', words: 'dark light theme', run: switchTheme },
              { id: 'sea', label: 'The sea today', group: 'Look', words: 'tide wind window', run: () => setSea(true) },
              { id: 'inside', label: 'Look inside', group: 'Look', words: 'components parts code', run: () => setInside(true) },
            ]}
          />
        </Part>
        <Part is="glass-switcher">
          <GlassSwitcher label="Pages you had open" apps={recent.map((v) => ({ id: v, label: VIEWS[v], icon: icon(v, 28) }))} open={switching} start={recent[1]} onClose={() => setSwitching(false)} onSelect={(id) => go(id as View)} />
        </Part>
        <Part is="glass-toast">
          <GlassToaster />
        </Part>
        {inside && <Inside onEnd={() => setInside(false)} />}
      </Backdrop>
    </SiteContext>
  )
}

/** Alone here, so that only the backdrop is made anew while its light changes. */
function Backdrop({ beach, theme, children }: { beach: Beach; theme: 'light' | 'dark'; children: ReactNode }) {
  const paint = useCoast(beach, theme)
  return (
    <GlassScene paint={paint} appearance={theme} className="sc">
      {children}
    </GlassScene>
  )
}
