import { useLocation, useNavigate } from '@tanstack/react-router'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCommand } from '@/components/neoteric/glass-command'
import { GlassHeader } from '@/components/neoteric/glass-header'
import { GlassNotifications } from '@/components/neoteric/glass-notifications'
import { GlassSwitcher } from '@/components/neoteric/glass-switcher'
import { GlassToaster } from '@/components/neoteric/glass-toast'
import { GlassTooltip } from '@/components/neoteric/glass-tooltip'
import { GlassUserMenu } from '@/components/neoteric/glass-user-menu'

import { ThemeButton } from '../site/frame'
import { switchTheme, useTheme } from '../site/theme'
import { clock, pictureOf, ROOMS, roomOf, workOf, WORKS } from './art'
import { icon } from './icons'
import { Inside, titleOf } from './inside'
import { Daylight, useToneAt } from './light'
import './showcase.css'
import { inDays, Part, SiteContext, VIEWS, type Site, type View } from './site'
import { SHELL, USES } from './uses'

const PAGES: Record<View, ComponentType> = {
  today: lazy(() => import('./today')),
  works: lazy(() => import('./works')),
  work: lazy(() => import('./work')),
  tickets: lazy(() => import('./tickets')),
  visit: lazy(() => import('./visit')),
  desk: lazy(() => import('./desk')),
}
const NEWS = [
  { id: 'tour', app: 'Your visit', title: 'The four o’clock tour has two places left', text: 'It starts at The Wheat Field.', time: 'now' },
  { id: 'loan', app: 'Paintings', title: 'This Friday the lamps go out', text: 'At 19:45, in the evening room.', time: 'Tue' },
]
const isView = (name: string): name is View => name in VIEWS

export default function Showcase() {
  const theme = useTheme()
  const hash = useLocation({ select: (l) => l.hash })
  const move = useNavigate()
  const [name, id = ''] = hash.split('/')
  const view: View = isView(name) ? name : 'today'
  const work = workOf(id)
  const [asked, setAsked] = useState(0)
  const go = useCallback(
    (to: View, id?: string) => {
      if (to === 'works') setAsked((n) => n + 1)
      void move({ to: '.', hash: to === 'today' ? '' : id ? `${to}/${id}` : to, hashScrollIntoView: false, resetScroll: false })
    },
    [move],
  )

  const [day, setDay] = useState(() => inDays(3))
  const [hour, setHour] = useState(12)
  const [guests, setGuests] = useState({ adult: 2, student: 0, child: 0 })
  const [booked, setBooked] = useState(false)
  const [route, setRoute] = useState(['mammes', 'pourville', 'planes', 'twilight', 'judith'])
  const site: Site = useMemo(
    () => ({
      work,
      go,
      asked,
      day,
      setDay,
      hour,
      setHour,
      guests,
      setGuests,
      booked,
      setBooked,
      route,
      setRoute,
      keep: (one) => setRoute((now) => (now.includes(one) ? now.filter((w) => w !== one) : [...now, one])),
    }),
    [work, go, asked, day, hour, guests, booked, route],
  )

  const [news, setNews] = useState(NEWS)
  const [reading, setReading] = useState(false)
  const [asking, setAsking] = useState(false)
  const [inside, setInside] = useState(false)
  const [switching, setSwitching] = useState(false)
  // The painting that was open last comes first.
  const [seen, setSeen] = useState(['pourville', 'twilight', 'planes', 'florence', 'lilies'])
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const page = view === 'work' ? `work/${work.id}` : view
  useEffect(() => {
    if (view === 'work') setSeen((now) => [work.id, ...now.filter((w) => w !== work.id)].slice(0, 6))
    if (first.current) return void (first.current = false)
    scrollTo({ top: 0, behavior: 'instant' })
    main.current!.focus({ preventScroll: true })
  }, [page])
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
  return (
    <SiteContext value={site}>
      <Daylight appearance={theme}>
        <a className="md-skip" href="#md-main" onClick={(e) => (e.preventDefault(), main.current!.focus())}>
          Skip to the page
        </a>
        <Head
          view={view}
          go={go}
          onAsk={() => setAsking(true)}
          onRead={() => setReading(!reading)}
          reading={reading}
          news={news.length}
          onSeen={() => setSwitching(true)}
          inside={inside}
          onInside={() => setInside(!inside)}
          kept={route.length}
          theme={theme}
        />
        {reading && (
          <div className="md-news">
            <Part is="glass-notifications">
              {news.length ? (
                <GlassNotifications label="News" items={news} onDismiss={(one) => setNews((now) => now.filter((n) => n.id !== one))} onClear={() => setNews([])} />
              ) : (
                <GlassButton onClick={() => setReading(false)}>Nothing new. Close</GlassButton>
              )}
            </Part>
          </div>
        )}

        <main ref={main} id="md-main" tabIndex={-1} className="md-main" data-view={view}>
          <Suspense fallback={<div className="md-wait" />}>
            <div key={page} className="md-page">
              <Page />
            </div>
          </Suspense>
        </main>

        <footer className="md-foot">
          <div>
            <strong>Museum of Daylight</strong>
            <p>
              The museum is invented, and nothing here is booked, paid or sent. The paintings are real. They belong to <a href="https://www.clevelandart.org/art/collection/search">The Cleveland Museum of Art</a>, which shares them with
              everybody under CC0. It has nothing to do with this page.
            </p>
          </div>
          <details>
            <summary>The {USES[view].length + SHELL.length} glass components on this page</summary>
            <ul>
              {[...USES[view], ...SHELL].map((one) => (
                <li key={one}>
                  <a href={`/docs/glass-${one}`}>{titleOf(`glass-${one}`)}</a>
                </li>
              ))}
            </ul>
          </details>
          <nav aria-label="Neoteric UI">
            <a href="/">Made with Neoteric UI</a>
            <a href="/docs">Get started</a>
            <ThemeButton />
          </nav>
        </footer>

        <Part is="glass-command">
          <GlassCommand
            open={asking}
            onClose={() => setAsking(false)}
            placeholder="A painting, a painter or a page"
            commands={[
              ...(Object.keys(VIEWS) as View[]).filter((v) => v !== 'work').map((v) => ({ id: v, label: VIEWS[v], group: 'Pages', run: () => go(v) })),
              ...WORKS.map((w) => ({ id: w.id, label: w.title, group: 'Paintings', hint: clock(w.hour), words: `${w.artist} ${w.year} ${roomOf(w).title}`, run: () => go('work', w.id) })),
              { id: 'theme', label: theme === 'dark' ? 'Light walls' : 'Dark walls', group: 'This page', words: 'dark light theme', run: switchTheme },
              { id: 'inside', label: 'Look inside: which component is which', group: 'This page', words: 'components parts code neoteric', run: () => setInside(true) },
            ]}
          />
        </Part>
        <Part is="glass-switcher">
          <GlassSwitcher
            label="Paintings you looked at"
            apps={seen.map((w) => ({ id: w, label: workOf(w).title, icon: <img className="md-thumb" src={pictureOf(w, true)} alt="" /> }))}
            open={switching}
            start={seen[1]}
            onClose={() => setSwitching(false)}
            onSelect={(w) => go('work', w)}
          />
        </Part>
        <Part is="glass-toast">
          <GlassToaster />
        </Part>
        {inside && <Inside onEnd={() => setInside(false)} />}
      </Daylight>
    </SiteContext>
  )
}

type HeadProps = { view: View; go: Site['go']; onAsk: () => void; onRead: () => void; onSeen: () => void; reading: boolean; inside: boolean; onInside: () => void; news: number; kept: number; theme: 'light' | 'dark' }

/** Its glass and its words follow what is behind them: dark over a night, light over a noon. */
function Head({ view, go, onAsk, onRead, onSeen, reading, inside, onInside, news, kept, theme }: HeadProps) {
  const tone = useToneAt(40, theme)
  return (
    <div className="md-head" data-ink={tone}>
      <Part is="glass-header">
        <GlassHeader
          label="Museum of Daylight"
          appearance={tone}
          brand={
            <button type="button" className="md-brand" onClick={() => go('today')}>
              Museum of Daylight
            </button>
          }
          here={view === 'work' ? '#works' : `#${view}`}
          onGo={(href, e) => {
            e.preventDefault()
            const [to, id] = href.slice(1).split('/')
            go(to as View, id)
          }}
          items={[
            { id: 'today', label: 'Today', href: '#today' },
            {
              id: 'rooms',
              label: 'Paintings',
              links: [{ label: 'All of them', href: '#works', detail: `${WORKS.length} on one wall` }, ...ROOMS.map((r) => ({ label: r.title, href: `#works/${r.id}`, detail: `${WORKS.filter((w) => roomOf(w) === r).length} paintings` }))],
            },
            {
              id: 'plan',
              label: 'Visit',
              links: [
                { label: 'Tickets', href: '#tickets', detail: 'From RM 14, free under 12' },
                { label: 'Your visit', href: '#visit', detail: 'Your route and your cards' },
                { label: 'Staff desk', href: '#desk', detail: 'What visitors never see' },
              ],
            },
          ]}
          end={
            <div className="md-end">
              <Part is="glass-tooltip">
                <GlassTooltip text="Search, Ctrl K" side="bottom">
                  <button type="button" className="glass-icon-button md-ask" aria-label="Search" onClick={onAsk}>
                    {icon('search')}
                  </button>
                </GlassTooltip>
              </Part>
              <GlassTooltip text="Which component is which" side="bottom">
                <button type="button" className="glass-icon-button" aria-label="Look inside" aria-pressed={inside} onClick={onInside}>
                  {icon('inside')}
                </button>
              </GlassTooltip>
              <button type="button" className="glass-icon-button md-bell" aria-expanded={reading} aria-label={news ? `News, ${news} new` : 'News'} data-some={news ? '' : undefined} onClick={onRead}>
                {icon('bell')}
              </button>
              <Part is="glass-user-menu">
                <GlassUserMenu
                  name="Nur Aina"
                  detail="Friend of the museum"
                  compact
                  items={[
                    { id: 'visit', label: 'Your visit', icon: icon('route'), hint: `${kept} paintings`, onSelect: () => go('visit') },
                    { id: 'seen', label: 'Paintings you looked at', icon: icon('later'), onSelect: onSeen },
                    { id: 'desk', label: 'Staff desk', icon: icon('desk'), line: true, onSelect: () => go('desk') },
                  ]}
                />
              </Part>
            </div>
          }
        />
      </Part>
    </div>
  )
}
