import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// Procedural wooden floor: rows of planks with staggered joints, per-plank
// colour variation, grain lines and dark gaps between boards. Painted on a
// canvas so no image files are needed. The pattern tiles seamlessly.

/** World size (metres) one copy of the texture covers. */
export const FLOOR_TILE_SIZE = 2.5

const SIZE = 1024
const ROWS = 8 // planks across one tile → ~31 cm wide boards
const PLANKS_PER_ROW = 2 // ~1.25 m long boards
const GAP = 3 // px between boards

const BASE_COLORS = ['#b98b62', '#a97b54', '#c39669', '#b08259', '#9f7350', '#c08d5f']

/** Small seeded PRNG so the floor looks the same on every load. */
function random(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function makeWoodFloorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')!
  const rand = random(42)

  // Gaps between boards show through as this colour.
  ctx.fillStyle = '#5a3d27'
  ctx.fillRect(0, 0, SIZE, SIZE)

  const rowH = SIZE / ROWS
  const plankW = SIZE / PLANKS_PER_ROW

  for (let row = 0; row < ROWS; row++) {
    const y = row * rowH
    // Stagger the joints row by row; wrap around so the texture still tiles.
    const offset = ((row * 0.37) % 1) * plankW
    for (let i = 0; i < PLANKS_PER_ROW; i++) {
      const x = offset + i * plankW
      // Each plank gets its own seed so a board that crosses the edge can be
      // painted identically on the other side, and the texture tiles.
      const seed = Math.floor(rand() * 2147483646) + 1
      for (const shift of [0, -SIZE, SIZE]) {
        const sx = x + shift
        if (sx + plankW > 0 && sx < SIZE) drawPlank(ctx, random(seed), sx, y, plankW, rowH)
      }
    }
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}

function drawPlank(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const px = x + GAP / 2
  const py = y + GAP / 2
  const pw = w - GAP
  const ph = h - GAP

  ctx.save()
  ctx.beginPath()
  ctx.rect(px, py, pw, ph)
  ctx.clip()

  // Base colour with a soft lengthwise shading.
  const base = BASE_COLORS[Math.floor(rand() * BASE_COLORS.length)]
  ctx.fillStyle = base
  ctx.fillRect(px, py, pw, ph)
  const shade = ctx.createLinearGradient(0, py, 0, py + ph)
  shade.addColorStop(0, 'rgba(255,255,255,0.06)')
  shade.addColorStop(1, 'rgba(0,0,0,0.08)')
  ctx.fillStyle = shade
  ctx.fillRect(px, py, pw, ph)

  // Grain: long wavy lines along the board.
  const lines = 10 + Math.floor(rand() * 8)
  for (let i = 0; i < lines; i++) {
    const gy = py + rand() * ph
    const amp = 1 + rand() * 3
    const freq = 0.004 + rand() * 0.01
    const phase = rand() * Math.PI * 2
    ctx.strokeStyle = rand() < 0.5 ? 'rgba(70,40,20,0.18)' : 'rgba(255,230,200,0.10)'
    ctx.lineWidth = 0.6 + rand() * 1.4
    ctx.beginPath()
    for (let gx = px; gx <= px + pw; gx += 8) {
      const yy = gy + Math.sin(gx * freq + phase) * amp
      if (gx === px) ctx.moveTo(gx, yy)
      else ctx.lineTo(gx, yy)
    }
    ctx.stroke()
  }

  // The odd knot.
  if (rand() < 0.35) {
    const kx = px + rand() * pw
    const ky = py + ph * (0.3 + rand() * 0.4)
    const knot = ctx.createRadialGradient(kx, ky, 0, kx, ky, 10)
    knot.addColorStop(0, 'rgba(60,35,18,0.55)')
    knot.addColorStop(1, 'rgba(60,35,18,0)')
    ctx.fillStyle = knot
    ctx.beginPath()
    ctx.ellipse(kx, ky, 14, 6, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}
