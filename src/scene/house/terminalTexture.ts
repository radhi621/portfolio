import { CanvasTexture, SRGBColorSpace } from 'three'
import { profile } from '../../data/profile'
import { REDUCED_MOTION } from '../../device'

// The CRT screen on the upper floor: a green terminal that types out a short
// boot message, waits, then starts over. Painted on a canvas (no font files),
// and only repainted when the visible text or the cursor changes.

const W = 1024
const H = 674
const FONT_SIZE = 40
const LINE_HEIGHT = 54
const MARGIN_X = 56
const MARGIN_Y = 70

const GREEN = '#5dff8f'
const DIM = '#2fae5c'

/** Lines of the boot message. A leading '#' prints the line dimmed. */
const LINES = [
  '#C:\\> boot portfolio.exe',
  '#Loading ........... OK',
  '',
  `Hi, I'm ${profile.name}`,
  profile.role,
  '',
  '  [o_o]/  Bolt says hi!',
  '',
  '> click the floppy to come in',
]

const CHARS_PER_SECOND = 28
/** Pause on the finished message before typing it again. */
const HOLD_SECONDS = 7
const CURSOR_BLINK = 0.5

const TOTAL_CHARS = LINES.reduce((n, line) => n + line.replace(/^#/, '').length, 0)
const CYCLE = TOTAL_CHARS / CHARS_PER_SECOND + HOLD_SECONDS

export function createTerminal() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace

  let lastKey = ''

  /** Repaint for time `t` (seconds) if anything visible changed. */
  function update(t: number) {
    const local = t % CYCLE
    const shown = REDUCED_MOTION ? TOTAL_CHARS : Math.min(TOTAL_CHARS, Math.floor(local * CHARS_PER_SECOND))
    const cursorOn = Math.floor(t / CURSOR_BLINK) % 2 === 0
    const key = `${shown}:${cursorOn}`
    if (key === lastKey) return
    lastKey = key
    paint(ctx, shown, cursorOn)
    texture.needsUpdate = true
  }

  update(0)
  return { texture, update }
}

function paint(ctx: CanvasRenderingContext2D, shown: number, cursorOn: boolean) {
  // Phosphor background: dark green-black, brighter in the middle like a CRT.
  const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7)
  bg.addColorStop(0, '#0c2416')
  bg.addColorStop(1, '#030a06')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.font = `bold ${FONT_SIZE}px "Courier New", Consolas, monospace`
  ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = GREEN
  ctx.shadowBlur = 14

  // Print line by line until the typed characters run out; the cursor sits
  // right after the last character printed.
  let remaining = shown
  let cursorX = MARGIN_X
  let cursorY = MARGIN_Y
  for (let i = 0; i < LINES.length; i++) {
    const dim = LINES[i].startsWith('#')
    const text = LINES[i].replace(/^#/, '')
    const visible = text.slice(0, Math.max(0, remaining))
    const y = MARGIN_Y + i * LINE_HEIGHT
    ctx.fillStyle = dim ? DIM : GREEN
    ctx.fillText(visible, MARGIN_X, y)
    cursorX = MARGIN_X + ctx.measureText(visible).width
    cursorY = y
    remaining -= text.length
    if (remaining < 0 || (remaining === 0 && shown < TOTAL_CHARS)) break
  }

  if (cursorOn) {
    ctx.fillStyle = GREEN
    ctx.fillRect(cursorX + 4, cursorY - FONT_SIZE * 0.8, FONT_SIZE * 0.55, FONT_SIZE * 0.9)
  }
  ctx.shadowBlur = 0

  // Scanlines.
  ctx.fillStyle = 'rgba(0,0,0,0.22)'
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2)

  // Darker corners, like a curved tube.
  const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.68)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,0.65)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, W, H)
}
