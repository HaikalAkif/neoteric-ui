// The room's backdrop: sheets of silk that drift, with a word sunk between them. One light, waves where
// the silk is touched, colours by the hour, and the bright spot a glass disc throws on the cloth.

import type { LiveBackdrop } from '../components/neoteric/engine/stage'

const MAX_WAVES = 4
const WORD = 'Neoteric'

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uScale;
uniform float uTime;
uniform vec2 uLight;
uniform float uWake;       // 0 dark, 1 lit
uniform vec4 uWaves[${MAX_WAVES}];   // place, age in seconds, strength
uniform vec4 uDisc;        // place, radius, presence
uniform sampler2D uWord;
uniform vec4 uWordBox;     // place and size of its picture
uniform vec3 uDeep;        // silk in shadow
uniform vec3 uBody;        // silk in light
uniform vec3 uWarm;        // the two colours of its sheen
uniform vec3 uCool;
uniform vec3 uInk;         // the word
out vec4 color;

const int SHEETS = 9;

// Where the edge of a sheet lies at x, and its slope.
vec2 edge(float x, float i, float t) {
  float a = 0.118, b = 0.05, c = 0.021;
  float f1 = 1.35 + 0.05 * i, f2 = 2.7 - 0.09 * i, f3 = 5.1;
  float p1 = i * 0.42 + t * 0.10, p2 = i * 0.93 - t * 0.075 + 1.7, p3 = i * 1.9 + t * 0.13;
  float y = -0.92 + i * 0.205 - 0.085 * smoothstep(5.0, 6.0, i) + a * sin(x * f1 + p1) + b * sin(x * f2 + p2) + c * sin(x * f3 + p3);
  float d = a * f1 * cos(x * f1 + p1) + b * f2 * cos(x * f2 + p2) + c * f3 * cos(x * f3 + p3);
  return vec2(y, d);
}

void main() {
  vec2 pos = gl_FragCoord.xy / uScale;
  float unit = max(uSize.y, uSize.x * 0.62);

  // Waves push the cloth aside as they pass.
  vec2 push = vec2(0.0);
  float crest = 0.0;
  for (int k = 0; k < ${MAX_WAVES}; k++) {
    vec4 w = uWaves[k];
    if (w.w <= 0.0) continue;
    vec2 d = pos - w.xy;
    float l = max(length(d), 1.0);
    float off = l - w.z * 620.0;
    float body = exp(-off * off / 14000.0) * exp(-w.z * 1.25) * w.w;
    float ring = sin(off * 0.032) * body;
    push += d / l * ring * 34.0 * smoothstep(0.0, 60.0, l);
    crest += ring;
  }
  vec2 at = pos + push;
  vec2 u = (at - uSize * 0.5) / unit;
  vec2 lamp = (uLight - uSize * 0.5) / unit;

  // The folds run a little uphill.
  const mat2 TURN = mat2(0.9553, 0.2955, -0.2955, 0.9553);
  vec2 r = TURN * u;
  float px = 1.0 / (uScale * unit);
  float far = distance(u, lamp);
  float reach = mix(0.02, 1.0, uWake);
  float glow = reach / (1.0 + 5.5 * far * far);

  vec3 c = uDeep * 0.6;
  float word = 0.0;
  if (uWordBox.z > 0.0) {
    vec2 q = (at - uWordBox.xy) / uWordBox.zw;
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) word = texture(uWord, q).r;
  }

  for (int n = 0; n < SHEETS; n++) {
    float i = float(n);
    vec2 e = edge(r.x, i, uTime);
    float bend = sqrt(1.0 + e.y * e.y);
    float d = (r.y - e.x) / bend;               // below the edge is on this sheet

    // It throws a soft shadow on what lies above its edge.
    if (d < 0.0) {
      c *= 1.0 - 0.62 * exp(d / 0.055) * uWake;
      if (d < -px * 2.0) { if (n == 5) c = mix(c, uInk * (0.16 + 0.98 * smoothstep(0.0, 0.75, glow + 0.42 * uWake)), word); continue; }
    }

    // The cloth: a rolled edge, then long shallow folds along it.
    float roll = exp(-max(d, 0.0) * 17.0);
    float grain = r.x * 0.9 + d * 7.0 + i * 1.3;
    float fold = sin(grain * 2.2 + 1.6 * sin(r.x * 1.7 - uTime * 0.12 + i)) * 0.42 + sin(d * 46.0 + r.x * 3.1 + i * 2.0) * 0.13;
    vec2 across = normalize(vec2(-e.y, 1.0)) * TURN;   // away from the edge, back in the page's own axes
    vec3 normal = normalize(vec3(across * (fold * 0.8 - roll * 1.9), 1.0));
    vec3 ray = normalize(vec3(lamp - u, 0.34));
    float lit = max(dot(normal, ray), 0.0);
    vec3 half_ = normalize(ray + vec3(0.0, 0.0, 1.0));
    float sheen = pow(max(dot(normal, half_), 0.0), 26.0);
    float satin = pow(max(dot(normal, half_), 0.0), 5.0);

    vec3 hue = mix(uCool, uWarm, 0.5 + 0.5 * sin(grain * 1.1 + i * 0.8 + dot(normal.xy, vec2(2.4, -1.6))));
    float body = lit * (0.24 + 1.05 * glow) * uWake;
    vec3 sheet = mix(uDeep, uBody, clamp(body, 0.0, 1.0));
    sheet += hue * (satin * 0.16 + sheen * 0.62) * glow;

    // The lit thread along the edge, brightest where it faces the light.
    float facing = max(dot(-across, normalize(lamp - u + vec2(1e-4))), 0.0);
    float thread = exp(-pow(max(d, 0.0) / (px * 1.5 + 0.0009), 2.0));
    sheet += mix(hue, vec3(1.0), 0.45) * thread * (0.10 * uWake + 1.15 * glow * (0.3 + facing));

    c = mix(c, sheet, smoothstep(-px, px, d));
    // The word lies on the sixth sheet, so the ones after it drift over its feet.
    if (n == 5) c = mix(c, uInk * (0.16 + 0.98 * smoothstep(0.0, 0.75, glow + 0.42 * uWake)), word);
  }

  c += mix(uCool, uWarm, 0.5) * max(crest, 0.0) * 0.35;

  // The disc gathers the light and drops it on the far side, its colours a little apart.
  if (uDisc.w > 0.0) {
    vec2 away = uDisc.xy - uLight;
    float l = length(away);
    away = l > 1.0 ? away / l : vec2(0.0, 1.0);
    vec2 q = pos - uDisc.xy - away * uDisc.z * 1.32;
    vec2 s = vec2(dot(q, away), dot(q, vec2(-away.y, away.x))) / uDisc.z;
    vec3 along = vec3(s.x - 0.10, s.x, s.x + 0.10) + 0.55 * s.y * s.y;
    vec3 spot = exp(-along * along * 14.0) * exp(-s.y * s.y * 3.4);
    vec2 g = pos - uDisc.xy - away * uDisc.z * 0.25;
    c *= 1.0 - 0.3 * uDisc.w * exp(-dot(g, g) / (uDisc.z * uDisc.z * 1.5));
    c += spot * (0.25 + 0.75 * uWarm) * uDisc.w * uWake * 0.55 * exp(-l / 900.0);
  }
  color = vec4(clamp(c, 0.0, 1.0), 1.0);
}`

type Color = readonly [number, number, number]
const hex = (s: string): Color => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as unknown as Color

/** The light through a day. `deep`, `body`: the cloth in shadow and in light; `warm`, `cool`: its sheen. */
const DAY = [
  { at: 0, deep: '#04070b', body: '#1d3a47', warm: '#cfe6df', cool: '#5d93b8', ink: '#e3eeee' },
  { at: 4.5, deep: '#070a14', body: '#2b3a58', warm: '#e9cfc0', cool: '#6f8fc4', ink: '#ecebf0' },
  { at: 6.5, deep: '#2a2437', body: '#b0707a', warm: '#ffd3a6', cool: '#9bb4e8', ink: '#fff3e6' },
  { at: 9, deep: '#8ba0ab', body: '#e4e6df', warm: '#fff0cf', cool: '#cfe6f2', ink: '#1d3440' },
  { at: 15, deep: '#93a5a6', body: '#ece8da', warm: '#ffedc0', cool: '#d3e8ea', ink: '#1f3338' },
  { at: 17.5, deep: '#5a2b20', body: '#d98848', warm: '#ffdf9a', cool: '#e58a7a', ink: '#fff1d6' },
  { at: 19, deep: '#1f0a12', body: '#8c2f2c', warm: '#ffb066', cool: '#c65a7c', ink: '#ffe9d2' },
  { at: 21, deep: '#070810', body: '#27384f', warm: '#f0cdb0', cool: '#5f86b4', ink: '#ebeaf0' },
  { at: 24, deep: '#04070b', body: '#1d3a47', warm: '#cfe6df', cool: '#5d93b8', ink: '#e3eeee' },
].map(({ at, ...c }) => ({ at, colors: [c.deep, c.body, c.warm, c.cool, c.ink].map(hex) }))

function colorsAt(hour: number) {
  const next = Math.max(1, DAY.findIndex((k) => k.at >= hour))
  const a = DAY[next - 1]
  const b = DAY[next]
  const t = (hour - a.at) / (b.at - a.at)
  // Mixed as light, so that the way from one to the next stays clear.
  return a.colors.map((from, i) => from.map((v, k) => Math.sqrt(v * v + (b.colors[i][k] ** 2 - v * v) * t)))
}

export const isDay = (hour: number) => hour > 7.8 && hour < 16.4
export const nameOf = (hour: number) =>
  hour < 4.5 ? 'Night' : hour < 7.8 ? 'Dawn' : hour < 11.5 ? 'Morning' : hour < 13.5 ? 'Noon' : hour < 16.4 ? 'Afternoon' : hour < 19.8 ? 'Dusk' : hour < 22 ? 'Evening' : 'Night'

/** What the page tells the silk. */
export class Silk implements LiveBackdrop {
  fragment = FRAGMENT
  hour = 0
  wake = 0
  disc = { x: 0, y: 0, r: 0, presence: 0 }
  waves: { x: number; y: number; age: number; strength: number }[] = []
  private word?: WebGLTexture
  private wordBox = [0, 0, 0, 0]

  touch(x: number, y: number, strength = 1) {
    this.waves = [...this.waves.slice(1 - MAX_WAVES), { x, y, age: 0, strength }]
  }

  /** Lets the waves run on; false when all have died away. */
  advance(dt: number) {
    for (const w of this.waves) w.age += dt
    this.waves = this.waves.filter((w) => w.age < 4)
    return this.waves.length > 0
  }

  start(gl: WebGL2RenderingContext) {
    this.word = gl.createTexture()
  }

  resize(gl: WebGL2RenderingContext, width: number, height: number, scale: number) {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const font = (size: number) => `700 ${size}px "Hanken Grotesk Variable", sans-serif`
    ctx.font = font(100)
    ctx.letterSpacing = '-4px'
    const size = Math.min((width * (width < 700 ? 0.9 : 0.8) * 100) / ctx.measureText(WORD).width, height * 0.5)
    const w = Math.min(width, Math.ceil((ctx.measureText(WORD).width * size) / 100 + size * 0.1))
    const h = Math.ceil(size * 1.3)
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx.scale(canvas.width / w, canvas.height / h)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)
    ctx.font = font(size)
    ctx.letterSpacing = `${-0.04 * size}px`
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(WORD, w / 2, size)
    this.wordBox = [(width - w) / 2, height * (width < 700 ? 0.33 : 0.44) - size * 0.68, w, h]
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.word!)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, canvas)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.activeTexture(gl.TEXTURE0)
  }

  update(gl: WebGL2RenderingContext, at: (name: string) => WebGLUniformLocation | null) {
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.word!)
    gl.uniform1i(at('uWord'), 1)
    gl.uniform4f(at('uWordBox'), ...(this.wordBox as [number, number, number, number]))
    gl.uniform1f(at('uWake'), this.wake)
    gl.uniform4f(at('uDisc'), this.disc.x, this.disc.y, this.disc.r, this.disc.presence)
    const waves = Array.from({ length: MAX_WAVES }, (_, i) => this.waves[i]).flatMap((w) => (w ? [w.x, w.y, w.age, w.strength] : [0, 0, 0, 0]))
    gl.uniform4fv(at('uWaves[0]'), waves)
    const names = ['uDeep', 'uBody', 'uWarm', 'uCool', 'uInk']
    colorsAt(this.hour).forEach(([r, g, b], i) => gl.uniform3f(at(names[i]), r, g, b))
  }
}
