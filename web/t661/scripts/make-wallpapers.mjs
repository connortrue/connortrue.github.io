// Builds the six PS1-style wallpapers for the Flikk Series 1 Wallpaper Pack.
// No dependencies: a tiny indexed painter, a dithered sky, chunky pixel art and
// a plain PNG writer and a plain ZIP store writer. Output goes to pack/, outside
// assets/, so the site does not serve it. The shop emails the pack after a
// PayPal payment.
import { deflateSync } from 'node:zlib'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const LOW_W = 320
const LOW_H = 180
const SCALE = 6
const OUT_W = LOW_W * SCALE
const OUT_H = LOW_H * SCALE
const HORIZON = 112

const PACK_DIR = fileURLToPath(new URL('../pack/', import.meta.url))
const PNG_DIR = join(PACK_DIR, 'flikk-series-1-wallpapers')
const ZIP_PATH = join(PACK_DIR, 'flikk-series-1-wallpapers.zip')

const rgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]
const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]
const light = (c, t = 0.45) => mix(c, [255, 255, 255], t)
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

// 5x7 pixel font. Only the letters the wallpapers use, plus a few extras.
const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
}

const THEMES = {
  shed: {
    sky: ['#1a1c46', '#3b2f6b', '#8a4d7a', '#e2825c', '#ffb45e'],
    sun: ['#ffd27a', '#fff0b8'],
    hillsFar: ['#3a3567', '#4a4178'],
    hillsNear: ['#1d2142', '#2a2c52'],
    ground: ['#3a2f47', '#2a2438', '#181a2e', '#0d1020'],
    ink: '#12152a',
    inkSoft: '#1b2038',
    warm: '#ffcf6b',
  },
  fair: {
    sky: ['#1f4f8f', '#3f7fbd', '#7fb6d6', '#cfe3d6', '#ffe9b0'],
    sun: ['#fff3cf', '#ffffff'],
    hillsFar: ['#4a7f7a', '#6aa093'],
    hillsNear: ['#2d5a54', '#3c6e63'],
    ground: ['#4e6e4c', '#37563f', '#223c34', '#12261f'],
    ink: '#18233b',
    inkSoft: '#243352',
    warm: '#ffe1a1',
  },
  night: {
    sky: ['#050713', '#0b1028', '#141f47', '#22366a', '#3d6580'],
    sun: ['#e9e6d2', '#fffbe8'],
    hillsFar: ['#141d3a', '#1d2b4f'],
    hillsNear: ['#0a1024', '#111a34'],
    ground: ['#142034', '#0e1828', '#080f1c', '#04070e'],
    ink: '#050812',
    inkSoft: '#0b1226',
    warm: '#ffd166',
  },
}

const FIGS = [
  { id: 'shed-dog-duke', name: 'SHED DOG DUKE', theme: 'shed', accent: '#d8a468', orbX: 246, orbY: 58 },
  { id: 'bolt-bucket-sal', name: 'BOLT BUCKET SAL', theme: 'shed', accent: '#4b86c4', orbX: 268, orbY: 46 },
  { id: 'blue-ribbon-bea', name: 'BLUE RIBBON BEA', theme: 'fair', accent: '#ffe6b8', orbX: 250, orbY: 36 },
  { id: 'tractor-pull-ty', name: 'TRACTOR PULL TY', theme: 'fair', accent: '#5aa35f', orbX: 226, orbY: 28 },
  { id: 'graveyard-gus', name: 'GRAVEYARD GUS', theme: 'night', accent: '#ffd84d', orbX: 252, orbY: 34 },
  { id: 'dispatch-dot', name: 'DISPATCH DOT', theme: 'night', accent: '#ffe6b8', orbX: 230, orbY: 28 },
]

function makeCanvas() {
  const buf = new Uint8Array(LOW_W * LOW_H * 3)
  const set = (x, y, c) => {
    if (x < 0 || y < 0 || x >= LOW_W || y >= LOW_H) return
    const i = (y * LOW_W + x) * 3
    buf[i] = c[0]
    buf[i + 1] = c[1]
    buf[i + 2] = c[2]
  }
  const rect = (x, y, w, h, c) => {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) set(xx, yy, c)
  }
  return { buf, set, rect }
}

function gradient(c, x0, y0, x1, y1, stops) {
  const cols = stops.map(rgb)
  for (let y = y0; y < y1; y++) {
    const pos = ((y - y0) / Math.max(1, y1 - y0 - 1)) * (cols.length - 1)
    const i = Math.min(cols.length - 2, Math.floor(pos))
    const frac = pos - i
    for (let x = x0; x < x1; x++) {
      const threshold = (BAYER[(y - y0) & 3][(x - x0) & 3] + 0.5) / 16
      c.set(x, y, frac > threshold ? cols[i + 1] : cols[i])
    }
  }
}

function orb(c, cx, cy, r, color, core) {
  for (let y = -r; y <= r; y += 2) {
    for (let x = -r; x <= r; x += 2) {
      const d = x * x + y * y
      if (d <= r * r) c.rect(cx + x, cy + y, 2, 2, d <= (r - 4) * (r - 4) ? core : color)
    }
  }
}

function hill(c, cx, half, peak, base, color, lit) {
  for (let x = cx - half; x <= cx + half; x++) {
    const t = 1 - Math.abs(x - cx) / half
    const h = Math.max(0, Math.round((t * (base - peak)) / 4) * 4)
    for (let y = base - h; y < base; y++) {
      const facet = x < cx && x - (cx - half) < half * 0.42 ? lit : color
      c.set(x, y, facet)
    }
  }
}

function line(c, x0, y0, x1, y1, color, thick = 2) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps
    c.rect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), thick, thick, color)
  }
}

function drawText(c, text, x, y, scale, color, shadow) {
  const glyphs = [...text].map((ch) => (ch === ' ' ? null : FONT[ch]))
  for (let pass = 0; pass < 2; pass++) {
    let cx = x
    for (let g = 0; g < glyphs.length; g++) {
      const glyph = glyphs[g]
      if (glyph === undefined) throw new Error(`Missing glyph: ${text[g]}`)
      if (!glyph) {
        cx += 4 * scale
        continue
      }
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] !== '#') continue
          if (pass === 0) c.rect(cx + col * scale + 1, y + row * scale + 1, scale, scale, shadow)
          else c.rect(cx + col * scale, y + row * scale, scale, scale, color)
        }
      }
      cx += 6 * scale
    }
  }
}

function drawStars(c, seed) {
  let s = seed
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(next() * LOW_W)
    const y = Math.floor(next() * 92)
    const size = next() > 0.82 ? 2 : 1
    const bright = next() > 0.6 ? '#eef3ff' : '#9fb2dd'
    c.rect(x, y, size, size, rgb(bright))
  }
}

function drawShed(c, theme, accent) {
  const ink = rgb(theme.ink)
  const soft = rgb(theme.inkSoft)
  // Fence rail and posts behind the shed.
  c.rect(0, 139, LOW_W, 2, soft)
  for (let x = 6; x < LOW_W; x += 22) c.rect(x, 132, 2, 22, soft)
  // Shed body and stepped roof.
  c.rect(36, 82, 42, 34, ink)
  for (let i = 0; i < 6; i++) c.rect(42 - i * 2, 70 + i * 2, 30 + i * 4, 2, ink)
  c.rect(62, 64, 5, 12, ink)
  // Door, window and a stripe of the fig's colour.
  c.rect(52, 98, 12, 18, rgb('#0a0d1a'))
  c.rect(38, 88, 10, 9, light(accent, 0.25))
  c.rect(40, 90, 6, 5, rgb(theme.warm))
  c.rect(36, 82, 42, 2, accent)
  // Paint cans and a rope toy on the ground.
  c.rect(84, 104, 9, 12, ink)
  c.rect(83, 102, 11, 2, soft)
  c.rect(96, 109, 6, 7, ink)
  c.rect(106, 112, 14, 4, soft)
  // Low bush blocks.
  c.rect(20, 108, 10, 8, ink)
  c.rect(24, 104, 6, 4, ink)
}

function drawFair(c, theme, accent) {
  const ink = rgb(theme.ink)
  const soft = rgb(theme.inkSoft)
  // Big top tent with accent and warm stripes.
  for (let i = 0; i < 20; i++) {
    const y = 72 + i * 2
    const half = Math.round((i + 1) * 1.6)
    const stripe = Math.floor(i / 3) % 2 === 0 ? light(accent, 0.1) : rgb(theme.warm)
    c.rect(66 - half, y, half * 2, 2, i < 2 ? ink : stripe)
  }
  c.rect(40, 106, 52, 8, ink)
  c.rect(48, 98, 6, 8, rgb('#0c1224'))
  c.rect(78, 98, 6, 8, rgb('#0c1224'))
  c.rect(65, 60, 2, 12, ink)
  c.rect(67, 60, 8, 4, accent)
  // A second small booth.
  c.rect(112, 94, 30, 20, soft)
  c.rect(110, 90, 34, 4, ink)
  c.rect(120, 100, 12, 6, rgb(theme.warm))
  // Ferris wheel.
  const cx = 238
  const cy = 76
  const r = 24
  for (let a = 0; a < 360; a += 5) {
    const rad = (a * Math.PI) / 180
    c.rect(Math.round(cx + Math.cos(rad) * r), Math.round(cy + Math.sin(rad) * r), 2, 2, ink)
  }
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180
    line(c, cx, cy, Math.round(cx + Math.cos(rad) * r), Math.round(cy + Math.sin(rad) * r), soft, 1)
    const gx = Math.round(cx + Math.cos(rad) * r)
    const gy = Math.round(cy + Math.sin(rad) * r)
    c.rect(gx - 1, gy - 1, 4, 4, a % 90 === 0 ? accent : rgb(theme.warm))
  }
  c.rect(cx - 2, cy - 2, 5, 5, ink)
  line(c, cx - 20, 114, cx, cy, ink, 2)
  line(c, cx + 20, 114, cx, cy, ink, 2)
  c.rect(cx - 24, 112, 48, 2, soft)
  // String of lights along the top.
  for (let x = 150; x < 208; x += 8) c.rect(x, 100, 2, 2, x % 16 === 0 ? accent : rgb(theme.warm))
}

function drawNight(c, theme, accent) {
  const ink = rgb(theme.ink)
  const soft = rgb(theme.inkSoft)
  // Water tower.
  line(c, 92, 112, 98, 76, ink, 2)
  line(c, 130, 112, 124, 76, ink, 2)
  line(c, 96, 92, 126, 92, ink, 2)
  line(c, 98, 92, 124, 104, soft, 1)
  line(c, 124, 92, 98, 104, soft, 1)
  c.rect(94, 60, 36, 18, ink)
  for (let i = 0; i < 4; i++) c.rect(96 + i * 2, 56 + i * 2, 32 - i * 4, 2, ink)
  c.rect(94, 60, 36, 2, accent)
  // Utility poles and sagging wires.
  for (const x of [34, 186]) {
    c.rect(x, 58, 3, 58, ink)
    c.rect(x - 9, 66, 21, 2, ink)
    c.rect(x - 7, 70, 2, 2, soft)
    c.rect(x + 9, 70, 2, 2, soft)
  }
  for (let x = 36; x <= 186; x++) {
    const t = (x - 36) / 150
    const sag = Math.round(Math.sin(Math.PI * t) * 7)
    c.rect(x, 68 + sag, 1, 1, soft)
    c.rect(x, 73 + sag, 1, 1, soft)
  }
  line(c, 186, 68, 280, 74, soft, 1)
  // Street lamp with a dithered cone of light.
  const lampX = 276
  c.rect(lampX, 74, 3, 44, ink)
  c.rect(lampX - 12, 74, 15, 2, ink)
  c.rect(lampX - 14, 76, 7, 4, accent)
  const glow = rgb(theme.warm)
  for (let y = 82; y < HORIZON; y++) {
    const half = Math.round(((y - 82) / (HORIZON - 82)) * 26) + 4
    for (let x = lampX - 11 - half; x <= lampX - 11 + half; x++) {
      const threshold = (BAYER[y & 3][((x % 4) + 4) % 4] + 0.5) / 16
      const edge = Math.abs(x - (lampX - 11)) / half
      if (0.24 + edge * 0.5 > threshold) c.set(x, y, mix(rgb(theme.ground[2]), glow, 0.3 + (1 - edge) * 0.35))
    }
  }
  // A small dispatch desk with a radio light.
  c.rect(210, 102, 26, 3, ink)
  c.rect(212, 105, 2, 9, ink)
  c.rect(232, 105, 2, 9, ink)
  c.rect(218, 96, 10, 6, ink)
  c.rect(220, 98, 2, 2, accent)
  c.rect(223, 98, 2, 2, rgb(theme.warm))
}

function buildFigure(fig) {
  const theme = THEMES[fig.theme]
  const accent = rgb(fig.accent)
  const c = makeCanvas()
  gradient(c, 0, 0, LOW_W, HORIZON, theme.sky)
  if (fig.theme === 'night') drawStars(c, 1000 + fig.orbX * 31 + fig.orbY)
  orb(c, fig.orbX, fig.orbY, fig.theme === 'night' ? 8 : 9, rgb(theme.sun[0]), rgb(theme.sun[1]))
  hill(c, 70, 118, 62, HORIZON + 2, rgb(theme.hillsFar[0]), rgb(theme.hillsFar[1]))
  hill(c, 226, 130, 70, HORIZON + 2, rgb(theme.hillsFar[0]), rgb(theme.hillsFar[1]))
  hill(c, 160, 170, 90, HORIZON + 2, rgb(theme.hillsNear[0]), rgb(theme.hillsNear[1]))
  gradient(c, 0, HORIZON, LOW_W, LOW_H, theme.ground)
  c.rect(0, HORIZON, LOW_W, 2, rgb(theme.hillsNear[1]))
  if (fig.theme === 'shed') drawShed(c, theme, accent)
  if (fig.theme === 'fair') drawFair(c, theme, accent)
  if (fig.theme === 'night') drawNight(c, theme, accent)
  // Wordmark and labels.
  drawText(c, 'BINGERFORGE', 12, 10, 1, accent, rgb('#080b18'))
  drawText(c, 'FLIKK', 12, 136, 2, rgb('#fff4dc'), rgb('#070a16'))
  c.rect(12, 152, 58, 2, accent)
  drawText(c, fig.name, 12, 157, 1, rgb('#fff4dc'), rgb('#070a16'))
  drawText(c, 'SMALL TOWN GRIT', 12, 168, 1, accent, rgb('#070a16'))
  return c.buf
}

function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const out = Buffer.alloc(12 + data.length)
  out.writeUInt32BE(data.length, 0)
  out.write(type, 4, 'ascii')
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}

function encodePng(low) {
  const stride = OUT_W * 3
  const raw = Buffer.alloc((stride + 1) * OUT_H)
  for (let y = 0; y < OUT_H; y++) {
    const lowRow = Math.floor(y / SCALE) * LOW_W
    const row = y * (stride + 1)
    raw[row] = 0
    for (let x = 0; x < OUT_W; x++) {
      const src = (lowRow + Math.floor(x / SCALE)) * 3
      const dst = row + 1 + x * 3
      raw[dst] = low[src]
      raw[dst + 1] = low[src + 1]
      raw[dst + 2] = low[src + 2]
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(OUT_W, 0)
  ihdr.writeUInt32BE(OUT_H, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

// A small ZIP writer using the store method. The PNGs are already compressed,
// so this keeps the build free of external tools.
function zipStore(entries) {
  const chunks = []
  const central = []
  let offset = 0
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0, 8)
    local.writeUInt16LE(0x21, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    chunks.push(local, nameBuf, data)
    const cd = Buffer.alloc(46)
    cd.writeUInt32LE(0x02014b50, 0)
    cd.writeUInt16LE(20, 4)
    cd.writeUInt16LE(20, 6)
    cd.writeUInt16LE(0x21, 14)
    cd.writeUInt32LE(crc, 16)
    cd.writeUInt32LE(data.length, 20)
    cd.writeUInt32LE(data.length, 24)
    cd.writeUInt16LE(nameBuf.length, 28)
    cd.writeUInt32LE(offset, 42)
    central.push(cd, nameBuf)
    offset += local.length + nameBuf.length + data.length
  }
  const centralBuf = Buffer.concat(central)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralBuf.length, 12)
  eocd.writeUInt32LE(offset, 16)
  return Buffer.concat([...chunks, centralBuf, eocd])
}

await rm(PNG_DIR, { recursive: true, force: true })
await mkdir(PNG_DIR, { recursive: true })
const entries = []
for (const fig of FIGS) {
  const png = encodePng(buildFigure(fig))
  const name = `flikk-${fig.id}-1920x1080.png`
  await writeFile(join(PNG_DIR, name), png)
  entries.push({ name, data: png })
  console.log(`wrote pack/flikk-series-1-wallpapers/${name} (${Math.round(png.length / 1024)} KB)`)
}
await rm(ZIP_PATH, { force: true })
const zip = zipStore(entries)
await writeFile(ZIP_PATH, zip)
console.log(`wrote pack/flikk-series-1-wallpapers.zip (${entries.length} files, ${Math.round(zip.length / 1024)} KB)`)
