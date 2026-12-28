// Everything that moves in the room, off React: the light, the hour, the disc and the waves.

import type { Stage } from '../components/neoteric/engine/stage'
import { Disc } from './disc'
import { isDay, Silk } from './silk'
import { breathe, strike } from './sound'

/** A whole day in this many seconds while it passes by itself. */
const DAY_LENGTH = 48

export class Room {
  readonly silk = new Silk()
  stage?: Stage
  disc?: Disc
  private hour: number
  private passing = false
  private hand?: { x: number; y: number }
  private handAt = 0
  private dimmed = false
  private begun = false
  private shown = ''
  /** Told when the hour on show, or whether it is day, changes. */
  onHour?: (hour: number, day: boolean) => void

  constructor(hour: number) {
    this.hour = this.silk.hour = hour
  }

  attach(stage: Stage) {
    this.stage = stage
    stage.playing = !stage.reduced
    stage.onFrame.add(this.step)
    // The word is drawn with the page's own font, so that has to be here first.
    void document.fonts.load('700 100px "Hanken Grotesk Variable"', 'Neoteric').then(() => {
      this.begun = true
      stage.resize()
    })
    return () => {
      this.stage = undefined
    }
  }

  setDisc(element: HTMLElement | null) {
    this.disc = element ? new Disc(element, strike) : undefined
    this.stage?.wake()
  }

  setHour(hour: number, passing = false) {
    this.hour = hour
    this.passing = passing
    this.stage?.wake()
  }
  setPlaying(on: boolean) {
    if (!this.stage) return
    this.stage.playing = on
    this.stage.wake()
  }
  setDim(on: boolean) {
    this.dimmed = on
    this.stage?.wake()
  }
  shine(x: number, y: number) {
    this.hand = { x, y }
    this.handAt = performance.now()
    this.stage?.wake()
  }
  touch(x: number, y: number, strength = 1) {
    if (!this.stage || this.stage.reduced) return
    this.silk.touch(x, y, strength)
    breathe()
    this.stage.wake()
  }
  throwDisc() {
    const turn = Math.random() * Math.PI * 2
    this.disc?.push(Math.cos(turn) * 2400, Math.sin(turn) * 2400)
    this.stage?.wake()
  }

  private step = (dt: number, stage: Stage) => {
    const { silk, disc } = this
    const { width: w, height: h } = stage
    let moving = false
    const ease = (from: number, to: number, speed: number, enough: number) => {
      const next = stage.reduced || Math.abs(to - from) < enough ? to : from + (to - from) * (1 - Math.exp(-dt * speed))
      if (next !== to) moving = true
      return next
    }

    if (this.begun && silk.wake < 1) {
      silk.wake = stage.reduced ? 1 : Math.min(1, silk.wake + dt / 2.6)
      moving = true
    }

    if (this.passing && stage.playing) this.hour = (this.hour + (dt * 24) / DAY_LENGTH) % 24
    // Over midnight the short way.
    if (this.hour - silk.hour > 12) silk.hour += 24
    if (silk.hour - this.hour > 12) silk.hour -= 24
    silk.hour = this.passing ? this.hour : ease(silk.hour, this.hour, 3, 0.01)
    const hour = ((silk.hour % 24) + 24) % 24
    if (silk.hour < 0 || silk.hour >= 24) silk.hour = hour
    const shown = `${Math.round(hour * 12)} ${isDay(hour)}`
    if (shown !== this.shown) {
      this.shown = shown
      this.onHour?.(this.passing ? hour : this.hour, isDay(hour))
    }

    // The light follows the hand, and wanders when there is none.
    const alone = !this.hand || (stage.playing && performance.now() - this.handAt > 6000)
    const t = stage.time
    const to = alone ? { x: w * (0.46 + 0.36 * Math.sin(t * 0.23 - 0.5)), y: h * (0.36 + 0.26 * Math.sin(t * 0.31 + 2.6)) } : this.hand!
    if (!stage.light[0] && !stage.light[1]) stage.light = [w * 0.1, h * 0.1]
    const speed = alone ? 1.2 : 7
    stage.light = [ease(stage.light[0], to.x, speed, 0.3), ease(stage.light[1], to.y, speed, 0.3)]
    stage.dim = ease(stage.dim, this.dimmed ? 0.42 : 1, 7, 0.004)

    if (disc) {
      moving = disc.step(dt, stage, silk.waves) || moving
      silk.disc = { x: disc.x, y: disc.y, r: disc.r, presence: silk.wake }
    }
    return silk.advance(dt) || moving
  }
}
