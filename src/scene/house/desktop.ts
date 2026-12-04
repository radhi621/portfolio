import { CanvasTexture, SRGBColorSpace } from 'three'
import { SCREEN_PX, TERMINAL_PX } from './deskLayout'
import { COLORS, PROMPT, shell, tickShell, visibleLines, type Line } from './shell'
import { SMALL_SCREEN } from '../../device'

// What the 27" monitor shows: a real desktop at true size (a 2560 × 1440
// panel, so its text is as small as on a real screen) and a terminal window on
// it. They're two canvases: the desktop at a modest resolution, and the
// terminal sharp enough to read when the camera zooms in on it.
//
// The terminal is a working shell (see shell.ts): zoom in on the monitor and
// type commands. Booting from the USB stick prints the boot sequence on it.

const MONO = '"JetBrains Mono", "Cascadia Mono", Consolas, "Courier New", monospace'
const SANS = 'system-ui, "Segoe UI", Helvetica, Arial, sans-serif'

function texture(canvas: HTMLCanvasElement) {
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

// --- Desktop -------------------------------------------------------------------

/** Desktop canvas pixels per screen pixel. */
const D = 0.625
const ICONS = ['Projects', 'CV.pdf', 'GitHub', 'Bolt.exe', 'Recycle Bin']

export function createWallpaper() {
  const W = SCREEN_PX.width * D
  const H = SCREEN_PX.height * D
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const tex = texture(canvas)
  let lastMinute = ''

  function paint(now: Date) {
    // Wallpaper: deep blue-black with a soft green aurora.
    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#070b12')
    bg.addColorStop(1, '#0b1410')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    const glow = ctx.createRadialGradient(W * 0.68, H * 0.42, 10, W * 0.68, H * 0.42, W * 0.45)
    glow.addColorStop(0, 'rgba(61, 220, 132, 0.22)')
    glow.addColorStop(1, 'rgba(61, 220, 132, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(125, 211, 252, 0.08)'
    ctx.font = `bold ${180 * D}px ${MONO}`
    ctx.textAlign = 'center'
    ctx.fillText('[o_o]', W * 0.7, H * 0.47)
    ctx.textAlign = 'left'

    // Desktop icons down the left, at real size (48 px icons, 13 px labels).
    ICONS.forEach((label, i) => {
      const x = 28 * D
      const y = (900 + i * 92) * D
      ctx.fillStyle = i === 3 ? '#e6dcc3' : ['#3b82f6', '#ef4444', '#a3a3a3', '', '#64748b'][i]
      ctx.beginPath()
      ctx.roundRect(x + 14 * D, y, 48 * D, 48 * D, 8 * D)
      ctx.fill()
      ctx.fillStyle = '#e5e7eb'
      ctx.font = `${13 * D}px ${SANS}`
      ctx.textAlign = 'center'
      ctx.fillText(label, x + 38 * D, y + 66 * D)
      ctx.textAlign = 'left'
    })

    // Taskbar (48 px), centred app icons, clock at the right.
    const bar = 48 * D
    ctx.fillStyle = 'rgba(16, 19, 24, 0.92)'
    ctx.fillRect(0, H - bar, W, bar)
    const apps = ['#22c55e', '#3b82f6', '#f59e0b', '#a855f7', '#e5e7eb']
    apps.forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.roundRect(W / 2 + (i - 2.5) * 44 * D + 6 * D, H - bar + 10 * D, 28 * D, 28 * D, 6 * D)
      ctx.fill()
    })
    ctx.fillStyle = '#e5e7eb'
    ctx.font = `${13 * D}px ${SANS}`
    ctx.textAlign = 'right'
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const date = now.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
    ctx.fillText(time, W - 20 * D, H - bar + 20 * D)
    ctx.fillStyle = '#9ca3af'
    ctx.fillText(date, W - 20 * D, H - bar + 38 * D)
    ctx.textAlign = 'left'
    tex.needsUpdate = true
  }

  function update(now: Date) {
    const minute = `${now.getHours()}:${now.getMinutes()}`
    if (minute === lastMinute) return
    lastMinute = minute
    paint(now)
  }

  return { texture: tex, update }
}

// --- Terminal ------------------------------------------------------------------

/** Terminal canvas pixels per screen pixel: sharp enough for the zoomed-in view. */
const T = 1.25
/**
 * Real-size 14 px text on computers. Phones show the whole window only ~375
 * px wide, so there the text is drawn larger (fewer columns) to stay readable.
 */
const FONT = (SMALL_SCREEN ? 32 : 14) * T
const LINE = FONT * 1.5
const TITLE_BAR = 34 * T
const PAD = 16 * T

export interface TerminalView {
  /** The visitor is zoomed in and typing: the cursor is solid. */
  focused: boolean
}

/**
 * The terminal window: draws the shell (shell.ts) — its scrollback, wrapped
 * to the window, and the prompt with what's being typed — and repaints only
 * when the shell changes or the cursor blinks.
 */
export function createTerminal() {
  const W = TERMINAL_PX.width * T
  const H = TERMINAL_PX.height * T
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const tex = texture(canvas)
  // Measured on every paint: the web font may arrive after the first one.
  let charW = FONT * 0.6
  let cols = 80
  const rows = Math.floor((H - TITLE_BAR - PAD * 2) / LINE)
  let last = ''

  function update(time: number, entering: boolean, view: TerminalView) {
    tickShell(time, entering)
    const cursorOn = view.focused || Math.floor(time * 2) % 2 === 0
    const key = `${shell.version}|${cursorOn}|${view.focused}`
    if (key === last) return
    last = key
    paint(cursorOn, view.focused)
  }

  function paint(cursorOn: boolean, focused: boolean) {
    // Window: rounded, with a title bar.
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#0c1014'
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 10 * T)
    ctx.fill()
    ctx.fillStyle = focused ? '#1f2630' : '#1a1f26'
    ctx.beginPath()
    ctx.roundRect(0, 0, W, TITLE_BAR, [10 * T, 10 * T, 0, 0])
    ctx.fill()
    ctx.fillStyle = '#9ca3af'
    ctx.font = `${13 * T}px ${SANS}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('bolt@pc: ~', W / 2, TITLE_BAR / 2)
    ctx.textAlign = 'left'
    ;['#4b5563', '#4b5563', '#ef4444'].forEach((c, i) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(W - (24 + (2 - i) * 22) * T, TITLE_BAR / 2, 6 * T, 0, Math.PI * 2)
      ctx.fill()
    })

    ctx.font = `${FONT}px ${MONO}`
    charW = ctx.measureText('M').width
    cols = Math.floor((W - PAD * 2) / charW)

    // Everything to show, wrapped into screen rows; the prompt line last.
    const lines: Line[] = [...visibleLines()]
    const showPrompt = !shell.typing
    if (showPrompt) lines.push([...PROMPT, [shell.input, COLORS.text]])
    const wrapped = lines.flatMap(wrap)
    // Scrolled back? Show an earlier window of rows (clamped to the top).
    shell.scroll = Math.min(shell.scroll, Math.max(0, wrapped.length - rows))
    const end = wrapped.length - shell.scroll
    const shown = wrapped.slice(Math.max(0, end - rows), end)

    ctx.font = `${FONT}px ${MONO}`
    ctx.textBaseline = 'top'
    let endCol = 0
    shown.forEach((row, r) => {
      let col = 0
      const y = TITLE_BAR + PAD + r * LINE
      for (const [t, color] of row) {
        ctx.fillStyle = color
        ctx.fillText(t, PAD + col * charW, y)
        col += t.length
      }
      endCol = col
    })

    // While scrolled back, a note at the bottom right instead of the cursor.
    if (shell.scroll > 0) {
      const note = `↓ ${shell.scroll} more`
      ctx.font = `${FONT * 0.8}px ${MONO}`
      const w = ctx.measureText(note).width + PAD
      ctx.fillStyle = '#1f2630'
      ctx.beginPath()
      ctx.roundRect(W - w - PAD / 2, H - LINE - PAD / 2, w, LINE, 6 * T)
      ctx.fill()
      ctx.fillStyle = COLORS.amber
      ctx.textBaseline = 'middle'
      ctx.fillText(note, W - w, H - LINE / 2 - PAD / 2)
    }
    // Cursor after the last character: solid while typing, blinking otherwise.
    else if (cursorOn) {
      const r = shown.length - 1
      const atEnd = endCol >= cols
      const x = PAD + (atEnd ? 0 : endCol) * charW
      const y = TITLE_BAR + PAD + (atEnd ? r + 1 : r) * LINE
      ctx.fillStyle = COLORS.green
      ctx.fillRect(x + 1, y + 2 * T, charW * 0.9, FONT)
    }
    tex.needsUpdate = true
  }

  /** Splits a line into rows of at most `cols` characters, keeping colours. */
  function wrap(line: Line): Line[] {
    const out: Line[] = [[]]
    let col = 0
    for (const [t, color] of line) {
      let rest = t
      while (rest.length > 0) {
        const room = cols - col
        if (room <= 0) {
          out.push([])
          col = 0
          continue
        }
        const part = rest.slice(0, room)
        out[out.length - 1].push([part, color])
        col += part.length
        rest = rest.slice(part.length)
      }
    }
    return out
  }

  return { texture: tex, update }
}
