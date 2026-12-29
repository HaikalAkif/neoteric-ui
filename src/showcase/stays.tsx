import { useEffect, useMemo, useRef, useState } from 'react'

import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassCheckbox } from '@/components/neoteric/glass-checkbox'
import { GlassChips } from '@/components/neoteric/glass-chips'
import { GlassContext } from '@/components/neoteric/glass-context'
import { GlassDeck } from '@/components/neoteric/glass-deck'
import { GlassDrawer } from '@/components/neoteric/glass-drawer'
import { GlassExpand } from '@/components/neoteric/glass-expand'
import { GlassHistogram } from '@/components/neoteric/glass-histogram'
import { GlassMenu } from '@/components/neoteric/glass-menu'
import { GlassPagination } from '@/components/neoteric/glass-pagination'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPicks } from '@/components/neoteric/glass-picks'
import { GlassRange } from '@/components/neoteric/glass-range'
import { GlassRating } from '@/components/neoteric/glass-rating'
import { GlassReactions } from '@/components/neoteric/glass-reactions'
import { GlassSearch } from '@/components/neoteric/glass-search'
import { GlassSegmented } from '@/components/neoteric/glass-segmented'
import { GlassSelect } from '@/components/neoteric/glass-select'
import { GlassSkeleton } from '@/components/neoteric/glass-skeleton'
import { GlassTable } from '@/components/neoteric/glass-table'
import { toast } from '@/components/neoteric/glass-toast'
import { useWidth } from '@/components/neoteric/use-chart'

import { BEACHES, beachOf, icon, Picture, PLACES, rm, WANTS, type Place } from './data'
import { datesOf, Part, useSite } from './site'


const PER_PAGE = 4
const PRICES = PLACES.map((p) => p.price)

export default function Stays() {
  const { setPlace, setBeach, go, saved, toggleSaved, stay } = useSite()
  const [words, setWords] = useState('')
  const [wants, setWants] = useState<string[]>([])
  const [beaches, setBeaches] = useState<string[]>([])
  const [price, setPrice] = useState<[number, number]>([0, 450])
  const [walk, setWalk] = useState<[number, number]>([0, 10])
  const [breakfast, setBreakfast] = useState(false)
  const [sort, setSort] = useState('stars')
  const [as, setAs] = useState('cards')
  const [page, setPage] = useState(1)
  const [drawer, setDrawer] = useState(false)
  const [liked, setLiked] = useState<string[]>([])
  const [round, setRound] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const narrow = useWidth(root) < 900

  const found = useMemo(() => {
    const all = PLACES.filter(
      (p) =>
        `${p.name} ${beachOf(p.beach).title} ${p.text}`.toLowerCase().includes(words.trim().toLowerCase()) &&
        wants.every((w) => p.wants.includes(w)) &&
        (!beaches.length || beaches.includes(p.beach)) &&
        p.price >= price[0] &&
        p.price <= price[1] &&
        p.walk >= walk[0] &&
        p.walk <= walk[1] &&
        (!breakfast || p.breakfast),
    )
    return all.sort((a, b) => (sort === 'price' ? a.price - b.price : sort === 'walk' ? a.walk - b.walk : b.stars - a.stars))
  }, [words, wants, beaches, price, walk, breakfast, sort])

  // Pretends to ask a server, so that the shapes of what is on its way can be seen.
  const asked = JSON.stringify([words, wants, beaches, breakfast, sort, page])
  const [busy, setBusy] = useState(true)
  useEffect(() => {
    setBusy(true)
    const timer = setTimeout(() => setBusy(false), 520)
    return () => clearTimeout(timer)
  }, [asked])
  useEffect(() => setPage(1), [found])
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE))
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const take = (place: Place) => {
    setPlace(place)
    setBeach(place.beach)
    go('book')
  }
  const clear = () => {
    setWords('')
    setWants([])
    setBeaches([])
    setPrice([0, 450])
    setWalk([0, 10])
    setBreakfast(false)
  }
  const filters = (
    <div className="sc-filters">
      <Part is="glass-picks">
        <GlassPicks label="Beach" options={BEACHES.map((b) => ({ value: b.id, label: b.title }))} value={beaches} onChange={setBeaches} placeholder="All five" />
      </Part>
      <Part is="glass-histogram">
        <GlassHistogram label="A night" values={PRICES} min={0} max={450} step={10} bars={18} value={price} onChange={setPrice} format={rm} count={(n) => `${n} of ${PRICES.length} places`} />
      </Part>
      <Part is="glass-range">
        <GlassRange label="Walk to the water" value={walk} onChange={setWalk} min={0} max={10} format={(v) => `${v} min`} names={['At least', 'At most']} />
      </Part>
      <Part is="glass-checkbox">
        <GlassCheckbox label="With breakfast" detail="Fruit, eggs, and roti if you ask" checked={breakfast} onChange={setBreakfast} />
      </Part>
    </div>
  )
  const chips = (
    <Part is="glass-chips">
      <GlassChips label="What you want there" options={WANTS} value={wants} onChange={setWants} />
    </Part>
  )
  const shape = (
    <Part is="glass-segmented">
      <GlassSegmented
        label="Show as"
        value={as}
        onChange={setAs}
        options={[
          { value: 'cards', label: 'Pictures' },
          { value: 'table', label: 'Table' },
        ]}
      />
    </Part>
  )
  const month = PLACES.find((p) => p.id === 'hammock')!

  return (
    <div ref={root}>
      <div className="sc-title">
        <h1>Places to stay</h1>
        <p>
          {datesOf(stay)}. {found.length} of {PLACES.length} are free.
        </p>
      </div>

      <div className="sc-tools">
        <Part is="glass-search">
          <GlassSearch label="Search the places" placeholder="Stilts, reef, Juara" value={words} onChange={setWords} width={260} />
        </Part>
        {!narrow && chips}
        {!narrow && <span className="sc-gap" />}
        {narrow && <GlassButton onClick={() => setDrawer(true)}>Filters</GlassButton>}
        {!narrow && shape}
        <Part is="glass-menu">
          <GlassMenu
            label="More"
            align="end"
            items={[
              { id: 'share', label: 'Copy a link to this list', icon: icon('share'), onSelect: () => toast('The link is copied', { detail: 'Well, it would be. This is a demo.' }) },
              { id: 'clear', label: 'Clear all filters', icon: icon('undo'), onSelect: clear },
              { id: 'print', label: 'Print', icon: icon('print'), line: true, onSelect: () => print() },
            ]}
          />
        </Part>
        {narrow && chips}
        {narrow && shape}
      </div>

      <div className="sc-stays">
        {!narrow && (
          <GlassPane radius={26} className="sc-aside" role="region" aria-label="Filters">
            {filters}
          </GlassPane>
        )}
        <Part is="glass-drawer">
          <GlassDrawer open={drawer} onClose={() => setDrawer(false)} title="Filters" side="right">
            {filters}
            <GlassButton tone="strong" onClick={() => setDrawer(false)}>
              Show {found.length} places
            </GlassButton>
          </GlassDrawer>
        </Part>
        <div className="sc-found">
          <h2 className="glass-unseen">What is free</h2>
          <div className="sc-found-top">
            <Part is="glass-select">
              <GlassSelect
                label="Best first by"
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'stars', label: 'What guests say' },
                  { value: 'price', label: 'Price' },
                  { value: 'walk', label: 'The way to the water' },
                ]}
              />
            </Part>
            {pages > 1 && as === 'cards' && (
              <Part is="glass-pagination">
                <GlassPagination label="More places" page={page} pages={pages} onChange={setPage} />
              </Part>
            )}
          </div>
          {as === 'table' ? (
            <Part is="glass-table">
              <GlassTable
                label="Places to stay"
                rows={found}
                selected={saved}
                onSelect={(ids) => {
                  for (const p of found) if (ids.includes(p.id) !== saved.includes(p.id)) toggleSaved(p.id)
                }}
                empty="Nothing is left. Clear a filter."
                columns={[
                  { key: 'name', title: 'Place', show: (p) => <button type="button" className="sc-link" onClick={() => take(p)}>{p.name}</button> },
                  { key: 'beach', title: 'Beach', show: (p) => beachOf(p.beach).title },
                  { key: 'stars', title: 'Stars', align: 'end' },
                  { key: 'price', title: 'A night', align: 'end', show: (p) => rm(p.price) },
                ]}
              />
            </Part>
          ) : (
            <div className="sc-places">
              {(busy ? Array.from({ length: Math.max(shown.length, 2) }, () => null) : shown).map((p, i) => (
                <Part key={p?.id ?? i} is="glass-context">
                  <GlassContext
                    label={p?.name ?? 'Loading'}
                    items={
                      p
                        ? [
                            { id: 'book', label: 'Book it', onSelect: () => take(p) },
                            { id: 'save', label: saved.includes(p.id) ? 'Do not keep it' : 'Keep it for later', onSelect: () => toggleSaved(p.id) },
                            { id: 'light', label: `See the light in ${beachOf(p.beach).title}`, line: true, onSelect: () => setBeach(p.beach) },
                          ]
                        : []
                    }
                  >
                    <GlassPane radius={26} className="sc-place">
                      <Part is="glass-skeleton">
                        <GlassSkeleton busy={!p} picture={170} lines={3}>
                          {p && (
                            <>
                              <Picture beach={p.beach} kind={p.kind} name={`Drawing of ${p.name}`} />
                              <div className="sc-place-words">
                                <div className="sc-row">
                                  <h3>{p.name}</h3>
                                  <strong>{rm(p.price)}</strong>
                                </div>
                                <p>
                                  {beachOf(p.beach).title}. {p.text}
                                </p>
                                <div className="sc-row">
                                  <Part is="glass-rating">
                                    <GlassRating label="Guests" value={p.stars} />
                                  </Part>
                                  <span className="sc-row">
                                    <button type="button" className="glass-icon-button sc-keep" aria-pressed={saved.includes(p.id)} aria-label={`Keep ${p.name}`} onClick={() => toggleSaved(p.id)}>
                                      {icon('save')}
                                    </button>
                                    <GlassButton tone="strong" onClick={() => take(p)} aria-label={`Book ${p.name}`}>
                                      Book
                                    </GlassButton>
                                  </span>
                                </div>
                              </div>
                            </>
                          )}
                        </GlassSkeleton>
                      </Part>
                    </GlassPane>
                  </GlassContext>
                </Part>
              ))}
              {!busy && !shown.length && (
                <GlassPane radius={26} className="sc-card">
                  <h3>Nothing is left</h3>
                  <p>No place has all of that. Take one wish away, or clear them all.</p>
                  <GlassButton onClick={clear}>Clear the filters</GlassButton>
                </GlassPane>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="sc-pair sc-section">
        <section aria-labelledby="month-title">
          <div className="sc-head">
            <div>
              <h2 id="month-title">Place of the month</h2>
              <p>Press it, and it opens.</p>
            </div>
          </div>
          <div className="sc-stack">
            <Part is="glass-expand">
              <GlassExpand
                title={month.name}
                more={
                  <>
                    <p>There is one path into Nipah, and it is a dry river. Most guests come by boat, get their feet wet, and find the hammocks already swinging.</p>
                    <p>Pak Din built the house from two older ones. The kitchen window came from a school, and the stairs from a ferry.</p>
                    <p>Dinner is at seven, when the bay turns red. It is fish, unless you say so in the morning.</p>
                    <GlassButton tone="strong" onClick={() => take(month)}>
                      Book it for {rm(month.price)}
                    </GlassButton>
                  </>
                }
              >
                <Picture beach={month.beach} kind={month.kind} className="sc-round" />
                <p>{month.text}</p>
              </GlassExpand>
            </Part>
            <Part is="glass-reactions">
              <GlassReactions
                label={`Reactions to ${month.name}`}
                value={liked}
                onChange={setLiked}
                options={[
                  { id: 'love', label: 'Love it', sign: '🧡', count: 41 },
                  { id: 'wave', label: 'I was there', sign: '🌊', count: 12 },
                  { id: 'turtle', label: 'Saw a turtle', sign: '🐢', count: 7 },
                ]}
              />
            </Part>
          </div>
        </section>
        <section aria-labelledby="deck-title">
          <div className="sc-head">
            <div>
              <h2 id="deck-title">Can’t decide?</h2>
              <p>Throw a place to the right to keep it, and to the left to forget it.</p>
            </div>
          </div>
          <Part is="glass-deck">
            <GlassDeck
              key={round}
              label="Places to decide on"
              cards={PLACES.slice(0, 6).map((p) => ({ ...p, title: p.name }))}
              onDecide={(p, side) => side === 'right' && !saved.includes(p.id) && toggleSaved(p.id)}
              onUndo={(p) => saved.includes(p.id) && toggleSaved(p.id)}
              empty={<GlassButton onClick={() => setRound(round + 1)}>{saved.length} kept. Go again</GlassButton>}
            >
              {(p) => (
                <div className="sc-throw">
                  <Picture beach={p.beach} kind={p.kind} />
                  <strong>{p.name}</strong>
                  <span>
                    {beachOf(p.beach).title}, {rm(p.price)} a night
                  </span>
                </div>
              )}
            </GlassDeck>
          </Part>
        </section>
      </div>
    </div>
  )
}
