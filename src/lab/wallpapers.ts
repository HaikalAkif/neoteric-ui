// Backdrops drawn in code: a dark one, a colourful one, and a bright one with lines and text, where
// bending is easiest to see and text on the glass is hardest to read.
import type { Paint } from '../components/neoteric/engine/renderer'

type Point = [number, number]

/** Dark sheets of paper, each with a lit edge. */
export const folds: Paint = (ctx, w, h) => {
  ctx.fillStyle = '#070708'
  ctx.fillRect(0, 0, w, h)
  // Each sheet: its upper edge as a curve, in shares of the page, and how light it is under the edge.
  const sheets: { edge: [Point, Point, Point, Point]; tone: number }[] = [
    { edge: [[-0.05, 0.42], [0.3, 0.5], [0.42, -0.12], [1.05, 0.1]], tone: 44 },
    { edge: [[-0.05, 0.86], [0.28, 0.72], [0.34, 0.1], [1.05, 0.34]], tone: 58 },
    { edge: [[-0.05, 0.7], [0.36, 1.12], [0.52, 0.22], [1.05, 0.62]], tone: 38 },
    { edge: [[-0.05, 1.08], [0.4, 0.98], [0.62, 0.4], [1.05, 0.9]], tone: 66 },
  ]
  for (const { edge, tone } of sheets) {
    const [a, b, c, d] = edge.map(([x, y]) => [x * w, y * h] as Point)
    const line = () => {
      ctx.beginPath()
      ctx.moveTo(...a)
      ctx.bezierCurveTo(...b, ...c, ...d)
    }
    line()
    ctx.lineTo(w * 1.05, h * 1.1)
    ctx.lineTo(-w * 0.05, h * 1.1)
    ctx.closePath()
    const sheet = ctx.createLinearGradient(w * 0.62, h * 0.1, w * 0.3, h * 0.95)
    sheet.addColorStop(0, `rgb(${tone} ${tone} ${tone + 3})`)
    sheet.addColorStop(0.45, `rgb(${tone * 0.36} ${tone * 0.36} ${tone * 0.38})`)
    sheet.addColorStop(1, '#060607')
    ctx.fillStyle = sheet
    ctx.fill()
    const light = ctx.createLinearGradient(0, 0, w, 0)
    light.addColorStop(0, 'rgb(255 255 255 / 0.12)')
    light.addColorStop(0.42, 'rgb(255 255 255 / 0.75)')
    light.addColorStop(0.7, 'rgb(255 255 255 / 0.95)')
    light.addColorStop(1, 'rgb(255 255 255 / 0.3)')
    line()
    ctx.strokeStyle = light
    ctx.lineWidth = 1.75
    ctx.stroke()
  }
}

type Silk = { back: string[]; tones: string[]; shade: string; edge: string }
const silk = ({ back, tones, shade, edge: shine }: Silk): Paint => (ctx, w, h) => {
  const night = ctx.createLinearGradient(0, 0, w, h)
  back.forEach((tone, i) => night.addColorStop(i / (back.length - 1), tone))
  ctx.fillStyle = night
  ctx.fillRect(0, 0, w, h)
  tones.forEach((tone, i) => {
    const y = h * (0.02 + i * 0.145)
    const edge = () => {
      ctx.beginPath()
      ctx.moveTo(-w * 0.05, y + h * 0.3)
      ctx.bezierCurveTo(w * 0.3, y + h * (0.34 - i * 0.01), w * 0.45, y - h * 0.22, w * 1.05, y - h * (0.16 - i * 0.02))
    }
    edge()
    ctx.lineTo(w * 1.05, h * 1.1)
    ctx.lineTo(-w * 0.05, h * 1.1)
    ctx.closePath()
    const fold = ctx.createLinearGradient(w * 0.5, y - h * 0.08, w * 0.56, y + h * 0.34)
    fold.addColorStop(0, tone)
    fold.addColorStop(1, shade)
    ctx.fillStyle = fold
    ctx.fill()
    edge()
    ctx.strokeStyle = shine
    ctx.lineWidth = 1.5
    ctx.stroke()
  })
}

/** Folds of silk at dusk and at dawn, for the previews in the docs. */
export const dusk = silk({
  back: ['#0c3140', '#1d3a47', '#3a1420'],
  tones: ['#14586a', '#e07a45', '#0f2f3d', '#b5402c', '#f0b98a', '#5a1a26', '#1a6272', '#2b0f1a'],
  shade: '#0a1820',
  edge: 'rgb(255 236 214 / 0.55)',
})
export const dawn = silk({
  back: ['#cfe6e8', '#e9eff0', '#f6d9cc'],
  tones: ['#8fc6cf', '#f4a882', '#dcebed', '#e98a72', '#fbe0c6', '#f0b7a8', '#7fbcc8', '#f7e6dc'],
  shade: '#eef3f3',
  edge: 'rgb(255 255 255 / 0.9)',
})

/** Bands of colour running across the page. */
export const ribbons: Paint = (ctx, w, h) => {
  ctx.fillStyle = '#14203f'
  ctx.fillRect(0, 0, w, h)
  const colors = ['#1b2c5e', '#23509a', '#2f86b7', '#66b9b2', '#f2d9a0', '#f4a259', '#e4572e', '#b3304c', '#641f45', '#2a1633']
  const band = (Math.hypot(w, h) / colors.length) * 0.62
  ctx.lineWidth = band + 1
  colors.forEach((color, i) => {
    const y = -h * 0.12 + i * band
    ctx.beginPath()
    ctx.moveTo(-band, y + h * 0.42)
    ctx.bezierCurveTo(w * 0.3, y + h * 0.5, w * 0.42, y - h * 0.42, w * 0.68, y - h * 0.02)
    ctx.bezierCurveTo(w * 0.84, y + h * 0.22, w * 0.9, y - h * 0.1, w + band, y - h * 0.2)
    ctx.strokeStyle = color
    ctx.stroke()
  })
}

/** A bright test card. */
export const testCard: Paint = (ctx, w, h) => {
  ctx.fillStyle = '#fbfbf8'
  ctx.fillRect(0, 0, w, h)
  const cell = 40
  ctx.lineWidth = 1
  for (let i = 0; i * cell < Math.max(w, h); i++) {
    ctx.strokeStyle = i % 4 ? '#d4d6da' : '#8b9099'
    const at = i * cell + 0.5
    ctx.beginPath()
    ctx.moveTo(at, 0)
    ctx.lineTo(at, h)
    ctx.moveTo(0, at)
    ctx.lineTo(w, at)
    ctx.stroke()
  }
  ;['#d7263d', '#f2a900', '#1b998b', '#2e5eaa', '#111318'].forEach((color, i) => {
    ctx.fillStyle = color
    ctx.fillRect(cell * 4 * i, cell * 10, cell * 4, cell * 2)
  })
  ctx.fillStyle = '#111318'
  ctx.font = `650 ${Math.max(56, w * 0.1)}px "Geologica Variable", sans-serif`
  ctx.textBaseline = 'middle'
  ctx.fillText('Straight lines', cell, cell * 7)
  ctx.font = '500 17px "Geologica Variable", sans-serif'
  for (let y = cell * 13; y < h; y += cell) ctx.fillText('The rim should bend these words, and the middle should blur them. '.repeat(6), cell, y)
}

/** A picture that covers the page. */
export const photo =
  (image: ImageBitmap): Paint =>
  (ctx, w, h) => {
    const scale = Math.max(w / image.width, h / image.height)
    ctx.drawImage(image, (w - image.width * scale) / 2, (h - image.height * scale) / 2, image.width * scale, image.height * scale)
  }
