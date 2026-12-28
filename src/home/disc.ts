// The glass disc: carried, thrown, bounced off the edges and off every pane.

import type { Stage } from '../components/neoteric/engine/stage'

const BOUNCE = 0.74
const FASTEST = 3600

export class Disc {
  x = 0
  y = 0
  vx = 0
  vy = 0
  r = 90
  held = false
  /** How far it is drawn out sideways (over 0) or upwards. */
  stretch = 0
  private stretchSpeed = 0
  private hand = { x: 0, y: 0 }
  private placed = false
  private readonly element: HTMLElement
  private readonly onHit: (force: number, side: number) => void

  constructor(element: HTMLElement, onHit: (force: number, side: number) => void) {
    this.element = element
    this.onHit = onHit
  }

  grab(x: number, y: number) {
    this.held = true
    this.hand = { x: x - this.x, y: y - this.y }
    this.carry(x, y)
  }
  private target = { x: 0, y: 0 }
  carry(x: number, y: number) {
    this.target = { x: x - this.hand.x, y: y - this.hand.y }
  }
  release() {
    this.held = false
  }
  push(vx: number, vy: number) {
    this.vx += vx
    this.vy += vy
  }

  /** False once it lies still. */
  step(dt: number, stage: Stage, waves: { x: number; y: number; age: number; strength: number }[]) {
    const { width: w, height: h } = stage
    this.r = Math.min(96, Math.max(58, Math.min(w, h) * 0.105))
    if (!this.placed) {
      this.placed = true
      this.x = w * 0.66
      this.y = h * (w < 700 ? 0.31 : 0.4)
    }

    if (this.held) {
      // Follows the hand like something with weight.
      const k = 420
      const c = 34
      this.vx += ((this.target.x - this.x) * k - this.vx * c) * dt
      this.vy += ((this.target.y - this.y) * k - this.vy * c) * dt
    } else {
      const slow = Math.exp(-dt * 0.85)
      this.vx *= slow
      this.vy *= slow
      if (stage.playing) {
        // Left alone it floats about over the word.
        const t = stage.time
        const calm = Math.exp(-Math.hypot(this.vx, this.vy) / 160)
        this.vx += (w * (0.5 + 0.3 * Math.sin(t * 0.21 + 0.55)) - this.x) * 0.55 * calm * dt
        this.vy += (h * (w < 700 ? 0.33 : 0.42) + h * 0.05 * Math.sin(t * 0.43) - this.y) * 0.9 * calm * dt
      }
      for (const wave of waves) {
        const dx = this.x - wave.x
        const dy = this.y - wave.y
        const l = Math.max(1, Math.hypot(dx, dy))
        const off = (l - wave.age * 620) / 90
        const shove = Math.exp(-off * off) * Math.exp(-wave.age * 1.1) * wave.strength * 2600 * dt
        this.push((dx / l) * shove, (dy / l) * shove)
      }
    }
    const speed = Math.hypot(this.vx, this.vy)
    if (speed > FASTEST) {
      this.vx *= FASTEST / speed
      this.vy *= FASTEST / speed
    }

    // In small steps, so that a hard throw does not pass through a pane.
    const steps = Math.ceil((speed * dt) / 24) || 1
    const boxes = [...stage.panes].filter((p) => !this.element.contains(p.element) && p.present && p.box).map((p) => p.box!)
    for (let i = 0; i < steps; i++) {
      this.x += (this.vx * dt) / steps
      this.y += (this.vy * dt) / steps
      for (const b of boxes) this.meet(b, w)
      this.wall(w, h)
    }

    const want = Math.max(-0.3, Math.min(0.3, (Math.abs(this.vx) - Math.abs(this.vy)) / 5200))
    this.stretchSpeed += ((want - this.stretch) * 460 - this.stretchSpeed * 17) * dt
    this.stretch = Math.max(-0.4, Math.min(0.4, this.stretch + this.stretchSpeed * dt))

    const rx = this.r * (1 + this.stretch)
    const ry = this.r / (1 + this.stretch)
    const s = this.element.style
    s.width = `${rx * 2}px`
    s.height = `${ry * 2}px`
    s.translate = `${this.x - rx}px ${this.y - ry}px`
    return this.held || speed > 1.5 || Math.abs(this.stretchSpeed) > 0.01
  }

  private wall(w: number, h: number) {
    const { r } = this
    if (this.x < r) this.hit(r - this.x, 0, 1, 0, w)
    if (this.x > w - r) this.hit(w - r - this.x, 0, -1, 0, w)
    if (this.y < r) this.hit(0, r - this.y, 0, 1, w)
    if (this.y > h - r) this.hit(0, h - r - this.y, 0, -1, w)
  }

  private meet(b: DOMRect, w: number) {
    // The pane without its corners' rounding, so the disc rolls round them.
    const c = Math.min(22, b.width / 2, b.height / 2)
    const nx = Math.min(Math.max(this.x, b.left + c), b.right - c)
    const ny = Math.min(Math.max(this.y, b.top + c), b.bottom - c)
    const dx = this.x - nx
    const dy = this.y - ny
    const l = Math.hypot(dx, dy)
    const reach = this.r + c
    if (l >= reach) return
    if (l > 0.01) return this.hit((dx / l) * (reach - l), (dy / l) * (reach - l), dx / l, dy / l, w)
    // Its centre is inside: out by the nearest side.
    const sides = [this.x - b.left, b.right - this.x, this.y - b.top, b.bottom - this.y]
    const i = sides.indexOf(Math.min(...sides))
    const out = [[-1, 0], [1, 0], [0, -1], [0, 1]][i]
    // Not at once: a pane that opens over the disc nudges it out.
    this.hit(out[0] * 22, out[1] * 22, out[0], out[1], w)
  }

  /** Moves it out by (mx, my) and throws it back along the normal. */
  private hit(mx: number, my: number, nx: number, ny: number, w: number) {
    this.x += mx
    this.y += my
    const into = this.vx * nx + this.vy * ny
    if (into >= 0) return
    this.vx -= (1 + BOUNCE) * into * nx
    this.vy -= (1 + BOUNCE) * into * ny
    if (into < -60) {
      this.stretchSpeed += (Math.abs(ny) - Math.abs(nx)) * Math.min(6, -into / 300)
      this.onHit(Math.min(1, -into / 1800), (this.x / w) * 2 - 1)
    }
  }
}
