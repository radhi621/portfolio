import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { COLORS, DESK, M, POSTERS, RUG } from './bedroomLayout'

// Painted (canvas) textures for the bedroom: no image files needed. Each is
// seeded, so it looks the same on every visit.

function random(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function repeating(texture: CanvasTexture, x: number, y: number) {
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(x, y)
  return texture
}

/** Cream 90s wallpaper with soft stripes and a small dotted pattern. One tile is 50 cm wide. */
export function makeWallpaper(widthUnits: number, heightUnits: number) {
  const tile = 0.5 * M
  return repeating(
    paint(256, 256, (ctx) => {
      ctx.fillStyle = COLORS.wallpaper
      ctx.fillRect(0, 0, 256, 256)
      ctx.fillStyle = COLORS.wallpaperStripe
      for (const x of [0, 128]) ctx.fillRect(x, 0, 40, 256)
      ctx.fillStyle = 'rgba(180, 150, 90, 0.35)'
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath()
        ctx.arc(84, y, 3, 0, Math.PI * 2)
        ctx.arc(212, y + 16, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }),
    widthUnits / tile,
    heightUnits / tile,
  )
}

/** Honey-coloured floorboards, 15 cm wide, with staggered joints. */
export function makeFloorboards(widthUnits: number, depthUnits: number) {
  const tile = 1.2 * M
  return repeating(
    paint(512, 512, (ctx) => {
      const rand = random(42)
      const boards = 8
      const h = 512 / boards
      ctx.fillStyle = COLORS.floor.dark
      ctx.fillRect(0, 0, 512, 512)
      for (let row = 0; row < boards; row++) {
        const offset = ((row * 0.37) % 1) * 512
        for (const shift of [-512, 0]) {
          ctx.fillStyle = `hsl(${26 + rand() * 6}, ${38 + rand() * 10}%, ${50 + rand() * 8}%)`
          ctx.fillRect(offset + shift + 2, row * h + 2, 508, h - 3)
        }
        // Grain
        ctx.strokeStyle = 'rgba(90, 55, 30, 0.18)'
        for (let g = 0; g < 6; g++) {
          const y = row * h + 6 + rand() * (h - 12)
          ctx.beginPath()
          ctx.moveTo(0, y)
          for (let x = 0; x <= 512; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + g) * 1.5)
          ctx.stroke()
        }
      }
    }),
    widthUnits / tile,
    depthUnits / tile,
  )
}

/** Desk wood: grain along the desk. */
export function makeDeskWood() {
  return repeating(
    paint(512, 512, (ctx) => {
      const rand = random(7)
      ctx.fillStyle = COLORS.desk
      ctx.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 90; i++) {
        const y = rand() * 512
        ctx.strokeStyle = rand() < 0.5 ? 'rgba(80, 50, 28, 0.3)' : 'rgba(190, 140, 95, 0.25)'
        ctx.lineWidth = 1 + rand() * 2
        ctx.beginPath()
        for (let x = 0; x <= 512; x += 8) {
          const yy = y + Math.sin(x * (0.004 + rand() * 0.001) + i) * 4
          if (x === 0) ctx.moveTo(x, yy)
          else ctx.lineTo(x, yy)
        }
        ctx.stroke()
      }
    }),
    (DESK.right - DESK.left) / (0.8 * M),
    1,
  )
}

/** Poster: a big green terminal greeting. */
export function makeHelloPoster() {
  const W = 420
  const H = Math.round((W * POSTERS[0].height) / POSTERS[0].width)
  return paint(W, H, (ctx) => {
    ctx.fillStyle = '#0a0f0c'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#2f9c5c'
    ctx.lineWidth = 6
    ctx.strokeRect(18, 18, W - 36, H - 36)
    ctx.fillStyle = '#6dff9e'
    ctx.font = 'bold 72px "Courier New", monospace'
    ctx.fillText('> HELLO,', 36, H * 0.38)
    ctx.fillText('  WORLD', 36, H * 0.38 + 86)
    ctx.fillRect(330, H * 0.38 + 30, 36, 62)
    ctx.font = '24px "Courier New", monospace'
    ctx.fillStyle = '#2f9c5c'
    ctx.fillText('RUN 10 PRINT "HI"', 36, H - 60)
  })
}

/** Poster: a pixel-art ringed planet over a starfield. */
export function makePlanetPoster() {
  const S = 512
  return paint(S, S, (ctx) => {
    const rand = random(9)
    ctx.fillStyle = '#141a3a'
    ctx.fillRect(0, 0, S, S)
    ctx.fillStyle = '#e8ecff'
    for (let i = 0; i < 70; i++) ctx.fillRect(Math.floor(rand() * 64) * 8, Math.floor(rand() * 64) * 8, 8, 8)
    const cx = 256
    const cy = 236
    const r = 130
    const bands = ['#ffb84d', '#ff8a3d', '#e0574a', '#ffb84d', '#ffd27a']
    for (let y = cy - r; y < cy + r; y += 16) {
      for (let x = cx - r; x < cx + r; x += 16) {
        if ((x + 8 - cx) ** 2 + (y + 8 - cy) ** 2 > r * r) continue
        ctx.fillStyle = bands[Math.floor(((y - cy + r) / (2 * r)) * bands.length)]
        ctx.fillRect(x, y, 16, 16)
      }
    }
    ctx.strokeStyle = '#7ee0ff'
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.ellipse(cx, cy, r * 1.6, r * 0.35, -0.25, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 64px "Courier New", monospace'
    ctx.textAlign = 'center'
    ctx.fillText('EXPLORE', S / 2, S - 50)
  })
}

/** A 90s rug: teal field, burgundy and cream border, a diamond in the middle. */
export function makeRug() {
  const W = 512
  const H = Math.round((W * RUG.depth) / RUG.width)
  return paint(W, H, (ctx) => {
    ctx.fillStyle = '#7a2e3a'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#efe3c8'
    ctx.fillRect(14, 14, W - 28, H - 28)
    ctx.fillStyle = '#2f7a78'
    ctx.fillRect(28, 28, W - 56, H - 56)
    ctx.fillStyle = '#e2b84f'
    ctx.beginPath()
    ctx.moveTo(W / 2, H * 0.22)
    ctx.lineTo(W * 0.7, H / 2)
    ctx.lineTo(W / 2, H * 0.78)
    ctx.lineTo(W * 0.3, H / 2)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#7a2e3a'
    ctx.beginPath()
    ctx.arc(W / 2, H / 2, 18, 0, Math.PI * 2)
    ctx.fill()
  })
}
