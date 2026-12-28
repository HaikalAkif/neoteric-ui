// Struck glass, made in the browser. Silent until the visitor asks for it.

let audio: AudioContext | undefined
let out: AudioNode | undefined
let last = 0

export function setSound(on: boolean) {
  if (!on) return void audio?.suspend()
  if (!audio) {
    audio = new AudioContext()
    const room = audio.createDynamicsCompressor()
    const level = audio.createGain()
    level.gain.value = 0.5
    room.connect(level).connect(audio.destination)
    out = room
  }
  void audio.resume()
}

function tone(at: number, freq: number, loud: number, length: number, to: AudioNode) {
  const wave = audio!.createOscillator()
  const gain = audio!.createGain()
  wave.frequency.value = freq
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(loud, at + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  wave.connect(gain).connect(to)
  wave.start(at)
  wave.stop(at + length)
}

/** The disc meets something. `force` 0 to 1; `side` -1 left to 1 right. */
export function strike(force: number, side: number) {
  if (audio?.state !== 'running' || force < 0.04) return
  const now = audio.currentTime
  if (now - last < 0.06) return
  last = now
  const pan = audio.createStereoPanner()
  pan.pan.value = Math.max(-1, Math.min(1, side)) * 0.7
  pan.connect(out!)
  const base = [523.25, 587.33, 659.25, 783.99, 880][Math.floor(Math.random() * 5)]
  // The partials of a struck bowl.
  ;[1, 2.71, 5.15, 8.43].forEach((ratio, i) => tone(now, base * ratio, (0.34 * force ** 0.8) / (i + 1) ** 1.4, 2.4 / (i + 1), pan))
}

/** A wave runs through the silk: a breath of air. */
export function breathe() {
  if (audio?.state !== 'running') return
  const now = audio.currentTime
  const buffer = audio.createBuffer(1, audio.sampleRate * 1.8, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const noise = audio.createBufferSource()
  noise.buffer = buffer
  const band = audio.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 0.8
  band.frequency.setValueAtTime(240, now)
  band.frequency.exponentialRampToValueAtTime(900, now + 0.35)
  band.frequency.exponentialRampToValueAtTime(180, now + 1.7)
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.25)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.75)
  noise.connect(band).connect(gain).connect(out!)
  noise.start(now)
}
