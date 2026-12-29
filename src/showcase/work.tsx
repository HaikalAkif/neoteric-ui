import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { GlassAction } from '@/components/neoteric/glass-action'
import { GlassBloom } from '@/components/neoteric/glass-bloom'
import { GlassBreadcrumbs } from '@/components/neoteric/glass-breadcrumbs'
import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassColor } from '@/components/neoteric/glass-color'
import { GlassDock } from '@/components/neoteric/glass-dock'
import { GlassDrawer } from '@/components/neoteric/glass-drawer'
import { GlassExpand } from '@/components/neoteric/glass-expand'
import { GlassLoupe } from '@/components/neoteric/glass-loupe'
import { GlassOptions } from '@/components/neoteric/glass-options'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPlayer } from '@/components/neoteric/glass-player'
import { GlassQuantity } from '@/components/neoteric/glass-quantity'
import { GlassRadio } from '@/components/neoteric/glass-radio'
import { GlassSlider } from '@/components/neoteric/glass-slider'
import { GlassTags } from '@/components/neoteric/glass-tags'
import { toast } from '@/components/neoteric/glass-toast'

import { clock, pictureOf, roomOf, sizeOf, sourceOf, WORKS, type Work } from './art'
import { icon } from './icons'
import { Painting, Tone } from './light'
import { Part, rm, useSite, wait } from './site'

/** The colour of the walls in each room. Dark paintings hang on dark walls. */
const WALLS: Record<string, string> = { morning: '#a9b4ba', noon: '#e4e6e7', afternoon: '#23413a', evening: '#4a2026', night: '#14171b' }
const PRINTS = [
  { value: 'a4', label: 'A4', price: 35 },
  { value: 'a3', label: 'A3', price: 55 },
  { value: 'a2', label: 'A2', price: 120 },
]
const FRAMES = [
  { value: 'none', label: 'Rolled, without a frame', price: 0 },
  { value: 'oak', label: 'Oak', price: 80 },
  { value: 'black', label: 'Black ash', price: 80 },
]
type Tool = 'near' | 'listen' | 'wall' | null

const isDark = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.24
}

export default function WorkPage() {
  const { work, go, route, keep } = useSite()
  const [tool, setTool] = useState<Tool>(null)
  const [wall, setWall] = useState(WALLS[roomOf(work).id])
  const [eye, setEye] = useState(155)
  const [printing, setPrinting] = useState(false)
  const [words, setWords] = useState<string[]>([])
  const at = WORKS.indexOf(work)
  const [before, after] = [WORKS.at(at - 1)!, WORKS[(at + 1) % WORKS.length]]
  const kept = route.includes(work.id)
  const tone = isDark(wall) ? 'dark' : 'light'
  const more = WORKS.filter((w) => w.artist === work.artist && w !== work)
  const use = (next: Tool) => setTool(tool === next ? null : next)
  return (
    <>
      <section className="md-room" data-live="" data-tone={tone} data-tool={tool ?? undefined} style={{ backgroundColor: wall, '--r': work.cm[1] / work.cm[0], '--up': (155 - eye) / 100 } as CSSProperties} aria-label={work.title}>
        <Tone is={tone}>
          <div className="md-crumbs">
            <Part is="glass-breadcrumbs">
              <GlassBreadcrumbs items={[{ label: 'Paintings', onPress: () => go('works') }, { label: roomOf(work).title, onPress: () => go('works', roomOf(work).id) }, { label: work.title }]} />
            </Part>
          </div>

          <figure className="md-hang">
            <Painting work={work} />
            {tool === 'near' && (
              <Part is="glass-loupe">
                <GlassLoupe src={pictureOf(work.id)} alt="" label={`Loupe over ${work.title}`} zoom={2.6} size={innerWidth < 900 ? 150 : 210} start={work.spot} className="md-loupe" />
              </Part>
            )}
            <figcaption>
              <strong>{work.artist}</strong>
              <em>{work.title}</em>
              <span>{work.year}</span>
              <span>{sizeOf(work)}</span>
            </figcaption>
          </figure>

          {tool === 'near' && <p className="md-look">Look for this: {work.look[0].toLowerCase() + work.look.slice(1)}.</p>}
          {tool === 'listen' && (
            <div className="md-tool">
              <Listen work={work} onPrevious={() => go('work', before.id)} onNext={() => go('work', after.id)} />
            </div>
          )}
          {tool === 'wall' && (
            <div className="md-tool">
              <GlassPane radius={26} className="md-tool-pane">
                <Part is="glass-color">
                  <GlassColor label="The wall" value={wall} onChange={setWall} swatches={Object.values(WALLS)} />
                </Part>
                <Part is="glass-slider">
                  <GlassSlider label="How high it hangs" min={135} max={175} value={eye} onChange={setEye} format={(v) => `${v} cm`} />
                </Part>
              </GlassPane>
            </div>
          )}

          <div className="md-dock">
            <Part is="glass-dock">
              <GlassDock
                label="Tools"
                items={[
                  { id: 'near', label: 'Closer', icon: icon('near'), active: tool === 'near', onPress: () => use('near') },
                  { id: 'listen', label: 'Listen', icon: icon('listen'), active: tool === 'listen', onPress: () => use('listen') },
                  { id: 'wall', label: 'Wall', icon: icon('wall'), active: tool === 'wall', onPress: () => use('wall') },
                  { id: 'keep', label: kept ? 'On route' : 'Route', icon: icon('route'), active: kept, onPress: () => keep(work.id) },
                  { id: 'print', label: 'Print', icon: icon('print'), active: printing, onPress: () => setPrinting(true) },
                ]}
              />
            </Part>
          </div>
          <div className="md-share">
            <Part is="glass-bloom">
              <GlassBloom
                label="Share"
                to="top-left"
                icon={icon('link', 22)}
                items={[
                  {
                    id: 'copy',
                    label: 'Copy the link',
                    icon: icon('link'),
                    onSelect: () =>
                      void navigator.clipboard.writeText(location.href).then(
                        () => toast('The link is copied'),
                        () => toast('The browser did not allow it'),
                      ),
                  },
                  { id: 'mail', label: 'Write a mail', icon: icon('mail'), onSelect: () => void (location.href = `mailto:?subject=${encodeURIComponent(work.title)}&body=${encodeURIComponent(location.href)}`) },
                  { id: 'source', label: 'Open it in Cleveland', icon: icon('down'), onSelect: () => void window.open(sourceOf(work), '_blank', 'noopener') },
                ]}
              />
            </Part>
          </div>
        </Tone>
      </section>

      <section className="md-about">
        <div>
          <p className="md-time" aria-hidden="true">
            {clock(work.hour)}
          </p>
          <h1>{work.title}</h1>
        </div>
        <div className="md-about-words">
          <h2 className="glass-unseen">About it</h2>
          <p>{work.text}</p>
          <dl>
            <div>
              <dt>Painter</dt>
              <dd>
                {work.artist}, {work.life}
              </dd>
            </div>
            <div>
              <dt>Painted</dt>
              <dd>{work.year}</dd>
            </div>
            <div>
              <dt>Made of</dt>
              <dd>{work.on}</dd>
            </div>
            <div>
              <dt>Size</dt>
              <dd>{sizeOf(work)}</dd>
            </div>
            <div>
              <dt>Belongs to</dt>
              <dd>
                <a href={sourceOf(work)}>The Cleveland Museum of Art, {work.number}</a>
              </dd>
            </div>
          </dl>
          <Part is="glass-tags">
            <GlassTags
              label="Your words for it"
              value={words}
              onChange={setWords}
              placeholder="Write one, then Enter"
              suggestions={['Quiet', 'Cold', 'I was here once', 'For my mother']}
              max={5}
              hint="Only you see them. They help you find it again."
            />
          </Part>
          <Part is="glass-expand">
            <GlassExpand
              title={work.look}
              more={
                <>
                  <p>
                    Stand an arm’s length away, then take four steps back. {work.artist} painted it on {work.on.replace(/^Oil on /, '')}, and at {sizeOf(work)} it is{' '}
                    {work.cm[1] > 150 ? 'wider than you are tall' : work.cm[1] > 90 ? 'about as wide as a door' : 'small enough to carry under an arm'}.
                  </p>
                  {more.length > 0 && (
                    <>
                      <strong>Also here by {work.artist}</strong>
                      <div className="md-also">
                        {more.map((w) => (
                          <button key={w.id} type="button" onClick={() => go('work', w.id)}>
                            <img src={pictureOf(w.id, true)} alt="" />
                            {w.title}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </>
              }
            >
              <span className="md-spot" style={{ backgroundImage: `url(${pictureOf(work.id)})`, backgroundPosition: `${work.spot.x * 100}% ${work.spot.y * 100}%` }} />
            </GlassExpand>
          </Part>
        </div>
      </section>

      <nav className="md-next" aria-label="Earlier and later paintings">
        {[before, after].map((w, i) => (
          <button key={w.id} type="button" data-tone="dark" onClick={() => go('work', w.id)}>
            <Painting work={w} alt="" loading="lazy" />
            <span>
              <b>
                {i ? 'Later' : 'Earlier'}, {clock(w.hour)}
              </b>
              <strong>{w.title}</strong>
              <span>{w.artist}</span>
            </span>
          </button>
        ))}
      </nav>
      <Print work={work} open={printing} onClose={() => setPrinting(false)} />
    </>
  )
}

/** The words on the label, read aloud by the browser. Where it has no voice, a clock goes on without it. */
function Listen({ work, onPrevious, onNext }: { work: Work; onPrevious: () => void; onNext: () => void }) {
  const script = useMemo(() => `${work.title}, by ${work.artist}. ${work.year}. ${work.text} Now look for this. ${work.look}.`.split(/(?<=[.”])\s+/), [work])
  // About how long a voice takes for each sentence.
  const ends = useMemo(() => {
    let sum = 0
    return script.map((s) => (sum += s.length / 14 + 0.6))
  }, [script])
  const duration = Math.ceil(ends.at(-1)!)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const speak = (from: number) => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const first = Math.max(
      0,
      ends.findIndex((end) => end > from),
    )
    const words = new SpeechSynthesisUtterance(script.slice(first).join(' '))
    words.lang = 'en-GB'
    speechSynthesis.speak(words)
  }
  const hush = () => 'speechSynthesis' in window && speechSynthesis.cancel()
  const play = (on: boolean) => {
    const from = time >= duration ? 0 : time
    setTime(from)
    setPlaying(on)
    if (on) speak(from)
    else hush()
  }
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((t) => Math.min(duration, t + 0.25)), 250)
    return () => clearInterval(timer)
  }, [playing, duration])
  useEffect(() => {
    if (time >= duration) setPlaying(false)
  }, [time, duration])
  useEffect(() => () => void hush(), [])
  const now = Math.max(
    0,
    ends.findIndex((end) => end > time),
  )
  return (
    <>
      <Part is="glass-player">
        <GlassPlayer
          title={work.title}
          artist="Read by your browser"
          cover={<img className="md-thumb" src={pictureOf(work.id, true)} alt="" />}
          time={time}
          duration={duration}
          playing={playing}
          onPlay={play}
          onSeek={(to) => {
            setTime(to)
            if (playing) speak(to)
          }}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      </Part>
      <p className="md-said">{script[time >= duration ? script.length - 1 : now]}</p>
    </>
  )
}

function Print({ work, open, onClose }: { work: Work; open: boolean; onClose: () => void }) {
  const [size, setSize] = useState('a3')
  const [frame, setFrame] = useState('none')
  const [count, setCount] = useState(1)
  const price = count * (PRINTS.find((p) => p.value === size)!.price + FRAMES.find((f) => f.value === frame)!.price)
  return (
    <GlassDrawer open={open} onClose={onClose} title="A print of it">
      <div className="md-print">
        <div className="md-proof" data-frame={frame}>
          <img src={pictureOf(work.id, true)} alt={`${work.title}, as a print`} />
        </div>
        <Part is="glass-options">
          <GlassOptions label="Size" width={86} value={size} onChange={setSize} options={PRINTS.map((p) => ({ value: p.value, label: p.label, detail: rm(p.price) }))} />
        </Part>
        <Part is="glass-radio">
          <GlassRadio label="Frame" value={frame} onChange={setFrame} options={FRAMES.map((f) => ({ value: f.value, label: f.label, detail: f.price ? `${rm(f.price)} more` : undefined }))} />
        </Part>
        <div className="md-line">
          <Part is="glass-quantity">
            <GlassQuantity label="How many" name={`Print of ${work.title}`} value={count} onChange={(n) => (n ? setCount(n) : onClose())} max={9} />
          </Part>
          <strong className="md-sum">{rm(price)}</strong>
        </div>
        <Part is="glass-action">
          <GlassAction tone="strong" onPress={() => wait(1300)} busy="Asking the shop" done="Set aside for you">
            Set it aside at the shop
          </GlassAction>
        </Part>
        <p>You pay when you pick it up, on your way out.</p>
        <GlassButton onClick={onClose}>Back to the painting</GlassButton>
      </div>
    </GlassDrawer>
  )
}
