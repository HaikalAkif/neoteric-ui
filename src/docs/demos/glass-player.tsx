import { useEffect, useState } from 'react'

import { GlassPlayer } from '@/components/neoteric/glass-player'

const songs = [
  { title: 'Low Tide', artist: 'The Night Ferry', duration: 214, cover: 'linear-gradient(150deg, #0e4a5c, #e07a45)' },
  { title: 'Paper Lanterns', artist: 'Sora Lane', duration: 187, cover: 'linear-gradient(150deg, #5a1a26, #f0b98a)' },
]

export default function PlayerDemo() {
  const [at, setAt] = useState(0)
  const [time, setTime] = useState(48)
  const [playing, setPlaying] = useState(false)
  const song = songs[at]
  const next = () => {
    setAt((at + 1) % songs.length)
    setTime(0)
  }
  // There is no sound here: a clock stands in for the audio element.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((t) => Math.min(song.duration, t + 1)), 1000)
    return () => clearInterval(timer)
  }, [playing, song])
  return <GlassPlayer {...song} cover={<div style={{ background: song.cover }} />} time={time} playing={playing} onPlay={setPlaying} onSeek={setTime} onPrevious={() => setTime(0)} onNext={next} />
}
