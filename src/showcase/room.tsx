import { useEffect, useState, type CSSProperties } from 'react'

import { GlassAction } from '@/components/neoteric/glass-action'
import { GlassControls } from '@/components/neoteric/glass-controls'
import { GlassDateReel } from '@/components/neoteric/glass-date-reel'
import { GlassDial } from '@/components/neoteric/glass-dial'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassPlayer } from '@/components/neoteric/glass-player'
import { GlassProgress } from '@/components/neoteric/glass-progress'
import { GlassReel } from '@/components/neoteric/glass-reel'
import { GlassSlider } from '@/components/neoteric/glass-slider'

import { beachOf, icon, Picture, wait } from './data'
import { inDays, Part, Section, useSite } from './site'

const list = (...words: string[]) => words.map((word) => ({ value: word, label: word }))
const DRINKS = list('Teh tarik', 'Kopi O', 'Milo ais', 'Sirap bandung', 'Limau ais', 'Coconut')
const SIZES = list('Small', 'Regular', 'Large')
const SWEET = list('0%', '25%', '50%', '75%', '100%')
const SONGS = [
  { title: 'Low Tide', artist: 'The Night Ferry', duration: 214, cover: 'linear-gradient(150deg, #0e4a5c, #e07a45)' },
  { title: 'Paper Lanterns', artist: 'Sora Lane', duration: 187, cover: 'linear-gradient(150deg, #5a1a26, #f0b98a)' },
]

export default function Room() {
  const { place } = useSite()
  const [on, setOn] = useState<Record<string, boolean>>({ fan: true, lamp: true })
  const [light, setLight] = useState(70)
  const [volume, setVolume] = useState(35)
  const [heat, setHeat] = useState(24)
  const [shade, setShade] = useState(20)
  const [drink, setDrink] = useState('Teh tarik')
  const [size, setSize] = useState('Regular')
  const [sugar, setSugar] = useState('50%')
  const [dinner, setDinner] = useState(() => {
    const at = inDays(13)
    at.setHours(19, 30)
    return at
  })
  const [at, setAt] = useState(0)
  const [time, setTime] = useState(48)
  const [playing, setPlaying] = useState(false)
  const [wash, setWash] = useState(62)
  const song = SONGS[at]
  // There is no sound here: a clock stands in for the audio element.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((t) => Math.min(song.duration, t + 1)), 1000)
    return () => clearInterval(timer)
  }, [playing, song])
  useEffect(() => {
    const timer = setInterval(() => setWash((v) => (v >= 100 ? 0 : v + 1)), 1200)
    return () => clearInterval(timer)
  }, [])
  const toggle = (id: string, label: string, sign: Parameters<typeof icon>[0], detail?: string) => ({ id, label, icon: icon(sign), detail: on[id] ? detail : undefined, on: !!on[id], onChange: (is: boolean) => setOn({ ...on, [id]: is }) })
  return (
    <>
      <div className="sc-title">
        <h1>{place.name}</h1>
        <p>Your room in {beachOf(place.beach).title}, from the hammock.</p>
      </div>
      <div className="sc-trio">
        <Part is="glass-controls">
          <GlassControls
            label="The room"
            toggles={[toggle('fan', 'Fan', 'fan', 'Slow'), toggle('lamp', 'Lamp', 'sun', `${light}%`), toggle('net', 'Net', 'net', 'Down'), toggle('quiet', 'Quiet', 'quiet', 'Until 9:00')]}
            levels={[
              { id: 'light', label: 'Lamp', icon: icon('sun'), value: light, onChange: setLight },
              { id: 'volume', label: 'Volume', icon: icon('sound'), value: volume, onChange: setVolume },
            ]}
          />
        </Part>
        <Part is="glass-dial">
          <GlassDial label="How cool" value={heat} onChange={setHeat} min={18} max={30} step={0.5} format={(v) => `${v.toFixed(1)}°`} size={208} />
        </Part>
        <div className="sc-stack">
          <GlassPane radius={26} className="sc-card sc-window">
            {/* The shutter comes down over the view. */}
            <div className="sc-shutter" style={{ '--shut': `${shade}%` } as CSSProperties}>
              <Picture beach={place.beach} name={`The view over ${beachOf(place.beach).title}`} />
            </div>
            <Part is="glass-slider">
              <GlassSlider label="Shutter" value={shade} onChange={setShade} format={(v) => (v ? `${v}% down` : 'Open')} />
            </Part>
          </GlassPane>
        </div>
      </div>

      <Section title="Something to drink?" text="It comes over the sand, so give it ten minutes.">
        <div className="sc-pair">
          <Part is="glass-reel">
            <GlassReel
              label="Your drink"
              wheels={[
                { label: 'Drink', options: DRINKS, value: drink, onChange: setDrink },
                { label: 'Size', options: SIZES, value: size, onChange: setSize },
                { label: 'Sugar', options: SWEET, value: sugar, onChange: setSugar },
              ]}
            />
          </Part>
          <GlassPane radius={26} className="sc-card">
            <h3>
              {drink}, {size.toLowerCase()}
            </h3>
            <p>{sugar === '0%' ? 'No sugar at all.' : `${sugar} of the sugar.`} It goes on your room.</p>
            <GlassAction tone="strong" busy="Shouting to the kitchen" done="On its way" onPress={() => wait(1400)}>
              Order it
            </GlassAction>
          </GlassPane>
        </div>
      </Section>

      <Section title="This evening">
        <div className="sc-pair">
          <Part is="glass-date-reel">
            <GlassDateReel label="Dinner" mode="both" minuteStep={15} min={inDays(0)} max={inDays(400)} value={dinner} onChange={setDinner} locale="en-GB" />
          </Part>
          <div className="sc-stack">
            <Part is="glass-player">
              <GlassPlayer
                {...song}
                cover={<div style={{ background: song.cover }} />}
                time={time}
                playing={playing}
                onPlay={setPlaying}
                onSeek={setTime}
                onPrevious={() => setTime(0)}
                onNext={() => {
                  setAt((at + 1) % SONGS.length)
                  setTime(0)
                }}
              />
            </Part>
            <GlassPane radius={26} className="sc-card sc-wash">
              <div>
                <h3>Your laundry</h3>
                <Part is="glass-progress">
                  <GlassProgress label="Drying in the wind" value={wash} />
                </Part>
              </div>
              <GlassProgress label="Shirts" value={wash} shape="ring" />
            </GlassPane>
          </div>
        </div>
      </Section>
    </>
  )
}
