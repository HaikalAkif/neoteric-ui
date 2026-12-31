// One WebGL2 context for all the glass on a page. A pane is drawn in it and copied into the pane's own
// 2D canvas, so the number of panes never meets the browser's limit on contexts, and a pane scrolls,
// stacks and clips like any other element.
//
// Nothing runs at rest: a frame is asked for when something changes, and a pane whose numbers are the
// same as in its last picture is not drawn again.

import { compile, coverAll, drawGlass, FROM_TOP_LEFT, pyramid, type Backdrop, type Program } from './gl'
import type { Optics, Rgb } from './look'
import { colorsUnder, PaneModel, type Cells, type PaneOptions } from './pane'
import { DOWNSAMPLE, GLASS } from './shaders'
import type { Box } from './spring'

/** Paints the backdrop, in CSS px. */
export type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void

type Gpu = {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  down: Program
  glass: Program
  framebuffer: WebGLFramebuffer
  anisotropy?: { name: number; max: number }
}

const MAX_LEVELS = 7
const MAX_TEXTURE = 4096
/** Fine enough to be sharper than the default frost, so the contrast found is not better than the real one. */
const CELL = 8
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2)

let gpu: Gpu | null | undefined
let frame = 0
let last = 0
/** Whether this frame has painted a backdrop that is not on the screen yet. One is enough for a frame. */
let painted = false
const scenes = new Set<Scene>()
const listeners = new Set<() => void>()

// Copying from the WebGL canvas with drawImage costs nothing where it stays on the GPU, but Firefox stalls
// on it for tens of milliseconds. Where the copies turn out slow, the picture is read as bytes instead.
const SLOW_COPY = 6
const copying = { count: 0, average: 0, asBytes: false }

function timeCopy(ms: number) {
  copying.count++
  copying.average += (ms - copying.average) * (copying.count === 1 ? 1 : 0.25)
  if (copying.count >= 4 && copying.average > SLOW_COPY) {
    copying.asBytes = true
    pace.run = 0
  }
}

// Where frames come late all the same while things move, moving glass is drawn at half the resolution,
// and once more in full when it has come to rest.
const LATE = 22
const pace = { at: 0, average: 0, run: 0, drew: false, coarse: false, full: true, settle: 0 }

function keepPace(now: number) {
  const gap = now - pace.at
  pace.at = now
  if (pace.drew && gap < 100) {
    pace.run++
    pace.average += (gap - pace.average) * (pace.run === 1 ? 1 : 0.2)
    if (pace.run > 8 && pace.average > LATE) pace.coarse = true
  } else pace.run = 0
}

const paneRatio = () => (pace.coarse && !pace.full ? Math.max(1, pixelRatio() / 2) : pixelRatio())

/** How much work was done, for the checks. */
export const stats = { frames: 0, draws: 0, uploads: 0 }

function start(canvas: HTMLCanvasElement): Gpu | null {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false })
  if (!gl) return null
  try {
    const ext = gl.getExtension('EXT_texture_filter_anisotropic')
    coverAll(gl)
    return {
      canvas,
      gl,
      down: compile(gl, DOWNSAMPLE),
      glass: compile(gl, GLASS),
      framebuffer: gl.createFramebuffer(),
      anisotropy: ext ? { name: ext.TEXTURE_MAX_ANISOTROPY_EXT, max: Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) } : undefined,
    }
  } catch (error) {
    console.error(error)
    return null
  }
}

function getGpu() {
  if (gpu !== undefined) return gpu
  const canvas = document.createElement('canvas')
  gpu = start(canvas)
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    gpu = null
    listeners.forEach((tell) => tell())
  })
  canvas.addEventListener('webglcontextrestored', () => {
    gpu = start(canvas)
    scenes.forEach((scene) => scene.reset())
    listeners.forEach((tell) => tell())
  })
  return gpu
}

/** Whether the glass can be drawn; without it a pane is plain CSS. */
export const canDraw = () => getGpu() !== null
export const onCanDraw = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

/** Asks for a frame. Cheap, and as often as wanted. */
export function schedule() {
  if (frame) return
  frame = requestAnimationFrame((now) => {
    frame = 0
    const dt = last ? (now - last) / 1000 : 1 / 60
    last = now
    stats.frames++
    keepPace(now)
    const before = stats.draws
    let moving = false
    painted = false
    const drawings: Drawing[] = []
    for (const scene of scenes) moving = scene.render(dt, drawings) || moving
    drawAll(drawings)
    pace.drew = stats.draws > before
    if (pace.coarse && pace.drew && !pace.full) {
      clearTimeout(pace.settle)
      pace.settle = window.setTimeout(() => {
        pace.full = true
        schedule()
      }, 120)
    }
    pace.full = false
    if (moving) schedule()
    else last = 0
  })
}

/** Where a pane is. One that is turned a little is drawn as if it stood upright, and turned by the browser. */
function placeOf(el: HTMLElement) {
  const box = el.getBoundingClientRect()
  if (el.dataset.turns === undefined || !box.width) return box
  const { offsetWidth: w, offsetHeight: h } = el
  return new DOMRect(box.x + (box.width - w) / 2, box.y + (box.height - h) / 2, w, h)
}

export class Scene {
  readonly panes = new Set<Pane>()
  private texture: WebGLTexture | null = null
  private levels = 1
  private width = 0
  private height = 0
  private scale = 1
  private stale = true
  /** Far from the screen: nothing of it is measured or drawn until it is back. */
  private away = false
  /** The backdrop in cells of about CELL px, for contrast. */
  private cells: Cells = { width: 0, height: 0, data: new Uint8Array() }
  /** The cells on their way from the GPU. */
  private packed?: { sync: WebGLSync; buffer: WebGLBuffer; width: number; height: number }
  /** The backdrop has changed since they were asked for. */
  private outdated = false
  /** The first colours of a new backdrop are not here yet. */
  private waiting = false
  version = 0
  private readonly canvas: HTMLCanvasElement
  private paint: Paint
  /** How many times finer than the page the backdrop is painted, for glass that magnifies it. */
  private readonly detail: number

  constructor(canvas: HTMLCanvasElement, paint: Paint, detail = 1) {
    this.canvas = canvas
    this.paint = paint
    this.detail = detail
    scenes.add(this)
  }

  setPaint(paint: Paint) {
    if (paint === this.paint) return
    this.paint = paint
    this.repaint()
  }

  /** The backdrop has changed, or its size has. */
  repaint() {
    this.stale = true
    schedule()
  }

  setAway(away: boolean) {
    if (away === this.away) return
    this.away = away
    if (!away) schedule()
  }

  /** Whether the colours known are those of the backdrop as it is now. */
  get known() {
    return !this.waiting && this.cells.width > 0
  }

  /** The context came back empty. */
  reset() {
    this.texture = null
    this.packed = undefined
    this.outdated = false
    this.repaint()
  }

  destroy() {
    scenes.delete(this)
    if (this.texture) gpu?.gl.deleteTexture(this.texture)
    this.drop()
  }

  render(dt: number, drawings: Drawing[]) {
    if (this.away) return false
    const sceneBox = this.canvas.getBoundingClientRect()
    if (!sceneBox.width || !sceneBox.height) return false
    if (this.stale) {
      const hidden = sceneBox.bottom < 0 || sceneBox.right < 0 || sceneBox.top > innerHeight || sceneBox.left > innerWidth
      if (hidden && painted) return true
      painted ||= hidden
      this.update(sceneBox.width, sceneBox.height)
    }

    let moving = this.collect()
    const views: [Pane, DOMRect][] = []
    for (const pane of this.panes) {
      moving = pane.advance(dt) || moving
      views.push([pane, placeOf(pane.element)])
    }
    for (const [pane, box] of views) {
      const drawing = pane.prepare(this, sceneBox, box)
      if (drawing) drawings.push(drawing)
    }
    return moving
  }

  private update(width: number, height: number) {
    this.stale = false
    this.width = width
    this.height = height
    this.scale = Math.min(pixelRatio() * this.detail, MAX_TEXTURE / Math.max(width, height))
    const w = Math.round(width * this.scale)
    const h = Math.round(height * this.scale)
    const { canvas } = this
    const resized = canvas.width !== w || canvas.height !== h
    if (resized) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0)
    this.paint(ctx, width, height)
    this.version++

    const gpu = getGpu()
    if (!gpu) return
    this.upload(gpu, w, h, resized)
  }

  private upload({ gl, down, framebuffer, anisotropy }: Gpu, w: number, h: number, resized: boolean) {
    stats.uploads++
    if (resized && this.texture) {
      gl.deleteTexture(this.texture)
      this.texture = null
    }
    gl.activeTexture(gl.TEXTURE0)
    if (!this.texture) {
      this.levels = Math.min(MAX_LEVELS, Math.floor(Math.log2(Math.max(w, h))) + 1)
      this.texture = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, this.texture)
      gl.texStorage2D(gl.TEXTURE_2D, this.levels, gl.RGBA8, w, h)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.name, anisotropy.max)
    }
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.canvas)

    pyramid(gl, down, framebuffer, this.texture, w, h, this.levels)
    // While the last colours are on their way they are not asked for again: a backdrop that changes in every frame would never get any.
    if (this.packed) this.outdated = true
    else {
      this.waiting = true
      this.ask()
    }
  }

  /** Has one small level read back. It arrives some frames later: waiting for it would stop the page until the GPU is done. */
  private ask() {
    if (!gpu || !this.texture) return
    const { gl, framebuffer } = gpu
    this.outdated = false
    const level = Math.min(this.levels - 1, Math.max(0, Math.round(Math.log2(CELL * this.scale))))
    const cw = Math.max(1, this.canvas.width >> level)
    const ch = Math.max(1, this.canvas.height >> level)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, level)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer)
    gl.bufferData(gl.PIXEL_PACK_BUFFER, cw * ch * 4, gl.STREAM_READ)
    gl.readPixels(0, 0, cw, ch, gl.RGBA, gl.UNSIGNED_BYTE, 0)
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    if (sync) this.packed = { sync, buffer, width: cw, height: ch }
    gl.flush()
  }

  /** Takes the cells once they are there; true while they are on their way. */
  private collect() {
    const { packed } = this
    if (!packed || !gpu) return false
    const { gl } = gpu
    const state = gl.clientWaitSync(packed.sync, 0, 0)
    if (state === gl.TIMEOUT_EXPIRED) return true
    if (state !== gl.WAIT_FAILED) {
      const data = new Uint8Array(packed.width * packed.height * 4)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, packed.buffer)
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, data)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null)
      this.cells = { width: packed.width, height: packed.height, data }
      this.version++
      this.waiting = false
    }
    this.drop()
    if (this.outdated) this.ask()
    return !!this.packed
  }

  private drop() {
    if (!this.packed) return
    gpu?.gl.deleteSync(this.packed.sync)
    gpu?.gl.deleteBuffer(this.packed.buffer)
    this.packed = undefined
  }

  colorsUnder(b: Box): Rgb[] {
    return colorsUnder(this.cells, b, this.width, this.height)
  }

  /** What the glass shader needs to know of the backdrop. */
  bind(gl: WebGL2RenderingContext): Backdrop {
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    return { width: this.width, height: this.height, scale: this.scale, maxLod: this.levels - 1 }
  }
}

/** A pane with a canvas of its own. */
export class Pane extends PaneModel {
  private drawn = ''
  private drawnRatio = 0
  private bytes?: ImageData
  private scrims = { pane: 0, lens: 0 }
  private readonly canvas: HTMLCanvasElement

  constructor(element: HTMLElement, canvas: HTMLCanvasElement, options: PaneOptions) {
    super(element, options, schedule)
    this.canvas = canvas
  }

  /** Whether it looks different from its last picture; if so it is on the next sheet. */
  prepare(scene: Scene, sceneBox: DOMRect, box: DOMRect): Drawing | undefined {
    if (!box.width || !box.height) return
    if (box.right < 0 || box.bottom < 0 || box.left > innerWidth || box.top > innerHeight) return

    // Rounded, so that a page on the move does not draw glass that stands still in its scene.
    const x = Math.round((box.left - sceneBox.left) * 64) / 64
    const y = Math.round((box.top - sceneBox.top) * 64) / 64
    const ratio = paneRatio()
    const { lens } = this
    const key = JSON.stringify([scene.version, x, y, Math.round(box.width * 64), Math.round(box.height * 64), this.options, lens, this.day])
    // A picture that is finer than wanted will do.
    if (key === this.drawn && ratio <= this.drawnRatio) return
    this.drawn = key
    this.drawnRatio = ratio
    stats.draws++

    const place = { x, y, w: box.width, h: box.height }
    const optics = this.opticsFor(place)
    // Until the colours of a new backdrop are known, the text stays as protected as it was.
    if (scene.known) {
      const readings = this.read((b) => scene.colorsUnder(b), place, optics)
      this.scrims = { pane: readings.pane.scrim, lens: readings.lens?.scrim ?? 0 }
      this.onReading?.(readings.lowest)
    }
    return { pane: this, scene, place, optics, w: Math.max(1, Math.round(box.width * ratio)), h: Math.max(1, Math.round(box.height * ratio)), left: 0, low: 0 }
  }

  /** Draws it on its place of the sheet. */
  paint({ gl, glass }: Gpu, { scene, place, optics, w, h, left, low }: Drawing) {
    gl.viewport(left, low, w, h)
    const { radius, lensRadius, appearance } = this.options
    drawGlass(gl, glass, scene.bind(gl), {
      place, optics, radius, lensRadius, lens: this.lens, appearance,
      size: [w, h],
      origin: [left, low],
      scrim: this.scrims.pane,
      lensScrim: this.scrims.lens,
      light: FROM_TOP_LEFT,
      gleam: 1,
      opacity: 1,
      asBytes: copying.asBytes,
    })
  }

  /** Takes its picture off the sheet. */
  take({ gl, canvas }: Gpu, { w, h, left, low }: Drawing) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
    const ctx = this.canvas.getContext('2d')!
    if (copying.asBytes) {
      if (this.bytes?.width !== w || this.bytes.height !== h) this.bytes = new ImageData(w, h)
      gl.readPixels(left, low, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(this.bytes.data.buffer))
      ctx.putImageData(this.bytes, 0, 0)
      return
    }
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(canvas, left, canvas.height - low - h, w, h, 0, 0, w, h)
  }
}

type Drawing = { pane: Pane; scene: Scene; place: Box; optics: Optics; w: number; h: number; left: number; low: number }

/** How wide a sheet is, unless one picture is wider, and how high it may be. */
const ROW = 2048
const SHEET = 4096
/** Kept between the pictures on a sheet. */
const GAP = 2

/** How many sheets in a row were far too big. */
let loose = 0

/** The browser copies the whole sheet, however little is on it. So it grows at once, and shrinks when it stays too big. */
function fit(canvas: HTMLCanvasElement, w: number, h: number) {
  const step = (v: number) => Math.ceil(v / 256) * 256
  const small = canvas.width < w || canvas.height < h
  loose = !small && canvas.width * canvas.height > 2 * step(w) * step(h) ? loose + 1 : 0
  if (!small && loose < 8) return
  canvas.width = small ? Math.max(canvas.width, step(w)) : step(w)
  canvas.height = small ? Math.max(canvas.height, step(h)) : step(h)
  loose = 0
}

/** Draws all the glass of a frame on one sheet and only then copies it out: going back and forth for each pane is what costs time. */
function drawAll(all: Drawing[]) {
  const gpu = getGpu()
  if (!gpu) return
  const { gl, canvas, glass } = gpu
  all.sort((a, b) => b.h - a.h)
  while (all.length) {
    // In rows, the highest first. What finds no room comes on the next sheet.
    const sheet: Drawing[] = []
    const rest: Drawing[] = []
    let [x, y, row, wide] = [0, 0, 0, 0]
    const most = Math.max(ROW, ...all.map((one) => one.w))
    for (const one of all) {
      if (x && x + one.w > most) [x, y, row] = [0, y + row + GAP, 0]
      if (sheet.length && y + one.h > SHEET) {
        rest.push(one)
        continue
      }
      ;[one.left, one.low] = [x, y]
      x += one.w + GAP
      row = Math.max(row, one.h)
      wide = Math.max(wide, x)
      sheet.push(one)
    }
    fit(canvas, wide, y + row)
    gl.useProgram(glass.program)
    gl.disable(gl.BLEND)
    for (const one of sheet) one.pane.paint(gpu, one)
    const started = performance.now()
    const { asBytes } = copying
    for (const one of sheet) one.pane.take(gpu, one)
    if (!asBytes) timeCopy((performance.now() - started) / sheet.length)
    all = rest
  }
}
