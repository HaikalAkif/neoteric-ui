// What the previews stand on. Each is drawn in code, by day and by night, and shows another side of the glass:
// fine lines show how it bends, soft lights how it blurs, and strong shapes what it does to colour.
import type { Paint } from '../components/neoteric/engine/renderer'
import { KINDS, pages, type Kind } from '../docs/content'
import { dawn, dusk } from '../lab/wallpapers'

/** The same number from 0 to 1 for the same place, so that a backdrop does not change as the page grows. */
const chance = (x: number, y: number, seed = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return n - Math.floor(n)
}
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** Height lines of a map. */
const contours = (tones: string[], line: string, strong: string): Paint => {
  const steps = tones.map(channels)
  const height = (x: number, y: number) =>
    0.5 + 0.2 * Math.sin(x / 171 + 1.1 * Math.sin(y / 233)) + 0.17 * Math.sin(y / 139 - x / 310 + 0.8) + 0.1 * Math.sin((x + y) / 97 + 2) * Math.cos((x - y) / 181)
  return (ctx, w, h) => {
    const every = Math.max(2, Math.sqrt((w * h) / 250_000))
    const [cols, rows] = [Math.ceil(w / every), Math.ceil(h / every)]
    const land = document.createElement('canvas')
    land.width = cols
    land.height = rows
    const to = land.getContext('2d')!
    const picture = to.createImageData(cols, rows)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const at = Math.min(0.999, Math.max(0, height(i * every, j * every))) * (steps.length - 1)
        const [a, b, t] = [steps[Math.floor(at)], steps[Math.floor(at) + 1], at % 1]
        const k = (j * cols + i) * 4
        for (let c = 0; c < 3; c++) picture.data[k + c] = a[c] + (b[c] - a[c]) * t
        picture.data[k + 3] = 255
      }
    to.putImageData(picture, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(land, 0, 0, cols * every, rows * every)

    const cell = Math.max(8, every * 2)
    const [nx, ny] = [Math.ceil(w / cell) + 1, Math.ceil(h / cell) + 1]
    const field = new Float32Array(nx * ny)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) field[j * nx + i] = height(i * cell, j * cell)
    for (let level = 1; level < 24; level++) {
      const z = level / 24
      ctx.beginPath()
      for (let j = 0; j < ny - 1; j++)
        for (let i = 0; i < nx - 1; i++) {
          const [a, b, c, d] = [field[j * nx + i], field[j * nx + i + 1], field[(j + 1) * nx + i + 1], field[(j + 1) * nx + i]]
          const cuts: [number, number][] = []
          if (a < z !== b < z) cuts.push([i + (z - a) / (b - a), j])
          if (b < z !== c < z) cuts.push([i + 1, j + (z - b) / (c - b)])
          if (d < z !== c < z) cuts.push([i + (z - d) / (c - d), j + 1])
          if (a < z !== d < z) cuts.push([i, j + (z - a) / (d - a)])
          for (let k = 0; k + 1 < cuts.length; k += 2) {
            ctx.moveTo(cuts[k][0] * cell, cuts[k][1] * cell)
            ctx.lineTo(cuts[k + 1][0] * cell, cuts[k + 1][1] * cell)
          }
        }
      ctx.strokeStyle = level % 4 ? line : strong
      ctx.lineWidth = level % 4 ? 1 : 1.75
      ctx.stroke()
    }
  }
}

/** A drawing board: squared paper with a plan on it. */
const drafting = (paper: string, fine: string, bold: string, fills: [string, string, string]): Paint => (ctx, w, h) => {
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, w, h)
  const unit = 24
  const block = unit * 20
  for (let y = 0; y < h; y += block)
    for (let x = 0; x < w; x += block) {
      const turn = chance(x / block, y / block) > 0.5
      ctx.fillStyle = fills[0]
      ctx.beginPath()
      ctx.moveTo(x + unit * (turn ? 14 : 5), y + unit * 13)
      ctx.arc(x + unit * (turn ? 14 : 5), y + unit * 13, unit * 5, Math.PI, Math.PI * 1.5)
      ctx.fill()
      ctx.fillStyle = fills[1]
      ctx.beginPath()
      ctx.moveTo(x + unit * 10, y + unit * 4)
      ctx.lineTo(x + unit * 18, y + unit * 4)
      ctx.lineTo(x + unit * (turn ? 10 : 18), y + unit * 12)
      ctx.fill()
      ctx.fillStyle = fills[2]
      ctx.fillRect(x + unit * 2, y + unit * 15, unit * 9, unit * 2)
    }
  for (const [step, tone, width] of [
    [unit, fine, 1],
    [unit * 5, bold, 1],
  ] as const) {
    ctx.beginPath()
    for (let x = 0.5; x < w; x += step) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
    }
    for (let y = 0.5; y < h; y += step) {
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
    }
    ctx.strokeStyle = tone
    ctx.lineWidth = width
    ctx.stroke()
  }
  ctx.beginPath()
  for (let y = 0; y < h; y += block)
    for (let x = 0; x < w; x += block) {
      for (const r of [5, 7.5, 10]) {
        ctx.moveTo(x + unit * (10 + r), y + unit * 10)
        ctx.arc(x + unit * 10, y + unit * 10, unit * r, 0, Math.PI * 2)
      }
      ctx.moveTo(x, y + block)
      ctx.lineTo(x + block, y)
    }
  ctx.strokeStyle = bold
  ctx.lineWidth = 1.5
  ctx.stroke()
}

/** Glazed tiles, each a quarter turn of the same few shapes. */
const tiles = (tones: string[], ground: string): Paint => (ctx, w, h) => {
  const size = 96
  const tone = (x: number, y: number, seed: number) => tones[Math.floor(chance(x, y, seed) * tones.length)]
  for (let j = 0; j * size < h; j++)
    for (let i = 0; i * size < w; i++) {
      ctx.save()
      ctx.translate((i + 0.5) * size, (j + 0.5) * size)
      ctx.rotate((Math.floor(chance(i, j, 1) * 4) * Math.PI) / 2)
      const half = size / 2
      ctx.fillStyle = tone(i, j, 2)
      ctx.fillRect(-half, -half, size + 0.5, size + 0.5)
      ctx.fillStyle = tone(i, j, 3)
      ctx.beginPath()
      if (chance(i, j, 4) > 0.4) {
        ctx.moveTo(-half, -half)
        ctx.arc(-half, -half, size, 0, Math.PI / 2)
        ctx.fill()
        ctx.fillStyle = tone(i, j, 5)
        ctx.beginPath()
        ctx.moveTo(-half, -half)
        ctx.arc(-half, -half, half, 0, Math.PI / 2)
      } else {
        ctx.arc(0, -half, half, 0, Math.PI)
        ctx.arc(0, half, half, Math.PI, 0)
      }
      ctx.fill()
      ctx.restore()
    }
  ctx.strokeStyle = ground
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let x = 0; x < w; x += size) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
  }
  for (let y = 0; y < h; y += size) {
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
  }
  ctx.stroke()
}

/** A street out of focus. */
const lights = (sky: string[], lamps: string[], strength: number, add: boolean): Paint => (ctx, w, h) => {
  const air = ctx.createLinearGradient(0, 0, w * 0.3, h)
  sky.forEach((tone, i) => air.addColorStop(i / (sky.length - 1), tone))
  ctx.fillStyle = air
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  if (add) ctx.globalCompositeOperation = 'lighter'
  const cell = 104
  for (let j = -1; j * cell < h + cell; j++)
    for (let i = -1; i * cell < w + cell; i++) {
      if (chance(i, j, 6) < 0.18) continue
      const [x, y] = [(i + chance(i, j, 7) * 1.4) * cell, (j + chance(i, j, 8) * 1.4) * cell]
      const r = 16 + chance(i, j, 9) ** 2 * 74
      const [red, green, blue] = channels(lamps[Math.floor(chance(i, j, 10) * lamps.length)])
      const a = strength * (0.45 + 0.55 * chance(i, j, 11))
      const disc = ctx.createRadialGradient(x, y, 0, x, y, r)
      disc.addColorStop(0, `rgb(${red} ${green} ${blue} / ${a * 0.7})`)
      disc.addColorStop(0.88, `rgb(${red} ${green} ${blue} / ${a})`)
      disc.addColorStop(1, `rgb(${red} ${green} ${blue} / 0)`)
      ctx.fillStyle = disc
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
  ctx.restore()
}

/** Hills one behind the other, with a low sun. */
const dunes = (sky: string[], sun: string, hills: [string, string][], ripple: string): Paint => (ctx, w, h) => {
  const air = ctx.createLinearGradient(0, 0, 0, h * 0.6)
  sky.forEach((tone, i) => air.addColorStop(i / (sky.length - 1), tone))
  ctx.fillStyle = air
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = sun
  ctx.beginPath()
  ctx.arc(w * 0.68, h * 0.27, Math.min(w, h) * 0.17, 0, Math.PI * 2)
  ctx.fill()
  hills.forEach(([lit, dark], i) => {
    const base = h * (0.3 + (i / hills.length) * 0.66)
    const swell = h * 0.075
    const ridge = (x: number) => base + swell * Math.sin((x / w) * (4.2 - i * 0.35) + i * 2.1) + swell * 0.5 * Math.sin((x / w) * 9 + i * 4)
    const trace = (down: number) => {
      const at = (x: number) => ridge(x) + down * (1 + 0.35 * Math.sin((x / w) * 7 + i))
      ctx.moveTo(-4, at(-4))
      for (let x = 8; x <= w + 12; x += 12) ctx.lineTo(x, at(x))
    }
    const slope = ctx.createLinearGradient(w * 0.3, base - swell, w * 0.42, base + h * 0.32)
    slope.addColorStop(0, lit)
    slope.addColorStop(1, dark)
    ctx.beginPath()
    trace(0)
    ctx.lineTo(w + 12, h)
    ctx.lineTo(-4, h)
    ctx.fillStyle = slope
    ctx.fill()
    ctx.beginPath()
    for (let k = 1; k < 9; k++) trace(k * h * 0.016)
    ctx.strokeStyle = ripple
    ctx.lineWidth = 1
    ctx.stroke()
  })
}

/** Rings around a point outside the page. */
const rings = (tones: string[], line: string): Paint => (ctx, w, h) => {
  const [x, y] = [w * 0.16, h * 1.08]
  const far = Math.hypot(w, h * 1.1)
  const band = 46
  for (let i = Math.ceil(far / band); i > 0; i--) {
    ctx.beginPath()
    ctx.arc(x, y, i * band, 0, Math.PI * 2)
    ctx.fillStyle = tones[i % tones.length]
    ctx.fill()
    ctx.strokeStyle = line
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
}

export const BACKDROPS = {
  silk: { title: 'Silk', light: dawn, dark: dusk },
  contours: {
    title: 'Contours',
    light: contours(['#bfe0e2', '#e6f0ec', '#fbeee0', '#f6c9ae', '#ee9f7e'], 'rgb(18 88 106 / 0.35)', 'rgb(18 88 106 / 0.7)'),
    dark: contours(['#071c26', '#0d3542', '#14586a', '#7a3a2c', '#d9713f'], 'rgb(255 226 196 / 0.28)', 'rgb(255 226 196 / 0.62)'),
  },
  drafting: {
    title: 'Drafting board',
    light: drafting('#f4f6f3', 'rgb(18 88 106 / 0.16)', 'rgb(18 88 106 / 0.5)', ['#f08a5d', '#8fc6cf', '#f3c78c']),
    dark: drafting('#0b2a36', 'rgb(190 232 238 / 0.14)', 'rgb(190 232 238 / 0.5)', ['#d9653b', '#1c7285', '#efb27f']),
  },
  tiles: {
    title: 'Tiles',
    light: tiles(['#f6ece0', '#8fc6cf', '#f4a882', '#e98a72', '#dcebed', '#f7cf9b'], '#fffaf3'),
    dark: tiles(['#0f2f3d', '#14586a', '#e07a45', '#5a1a26', '#1d3a47', '#f0b98a'], '#0a1820'),
  },
  lights: {
    title: 'Lights',
    light: lights(['#dff0f2', '#fdf3e8', '#f9dccb'], ['#f4a882', '#7fbcc8', '#f7cf9b', '#ffffff', '#e98a72'], 0.62, false),
    dark: lights(['#050d14', '#0d2530', '#2a0f1a'], ['#e07a45', '#1f7f95', '#f0b98a', '#b5402c', '#3aa6b5'], 0.5, true),
  },
  dunes: {
    title: 'Dunes',
    light: dunes(['#b9dde2', '#e8f1ee', '#fce3cd'], '#fff6e6', [['#f7d9bf', '#efc3a5'], ['#f3bb98', '#e79f80'], ['#eaa07f', '#d98068'], ['#a9d0d4', '#7fb7c0'], ['#cfe5e4', '#9ccad0']], 'rgb(255 255 255 / 0.4)'),
    dark: dunes(['#071923', '#143f4e', '#b5532f'], '#ffc98f', [['#8a3a28', '#4e1c20'], ['#5f2323', '#33121b'], ['#17505f', '#0c2b37'], ['#123c4a', '#081e28'], ['#0f2f3b', '#06141b']], 'rgb(255 214 176 / 0.16)'),
  },
  rings: {
    title: 'Rings',
    light: rings(['#f4a882', '#fbe0c6', '#8fc6cf', '#eef3f3', '#e98a72', '#f7e6dc', '#bfe0e4'], 'rgb(255 255 255 / 0.75)'),
    dark: rings(['#0f2f3d', '#14586a', '#0a1820', '#e07a45', '#5a1a26', '#0c3140', '#b5402c', '#f0b98a'], 'rgb(10 24 32 / 0.6)'),
  },
} satisfies Record<string, { title: string; light: Paint; dark: Paint }>
export type Backdrop = keyof typeof BACKDROPS
export const isBackdrop = (name: string): name is Backdrop => name in BACKDROPS

/** What each kind of component is shown on, taken in turns. Numbers and rows get the calmer ones. */
const TURNS: Record<Kind, Backdrop[]> = {
  Surfaces: ['silk', 'contours', 'dunes', 'lights', 'tiles', 'drafting', 'rings'],
  Navigation: ['lights', 'rings', 'contours', 'silk', 'dunes'],
  Forms: ['dunes', 'drafting', 'silk', 'contours', 'lights', 'rings'],
  Feedback: ['rings', 'lights', 'silk'],
  Data: ['contours', 'dunes', 'drafting', 'silk'],
  Showpieces: ['tiles', 'silk', 'lights', 'rings', 'contours'],
}
const own = Object.fromEntries((Object.keys(KINDS) as Kind[]).flatMap((kind) => pages.filter((page) => page.group === kind && page.demo).map((page, i) => [page.demo!, TURNS[kind][i % TURNS[kind].length]])))
export const backdropOf = (demo: string): Backdrop => own[demo] ?? 'silk'
