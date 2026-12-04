import { CanvasTexture, SRGBColorSpace } from 'three'
import { SCREEN_PX, TERMINAL_PX } from './deskLayout'
import { profile } from '../../data/profile'
import type { Focus } from '../../store'

// What the 27" monitor shows: a real desktop at true size (a 2560 × 1440
// panel, so its text is as small as on a real screen) and a terminal window on
// it. They're two canvases: the desktop at a modest resolution, and the
// terminal sharp enough to read when the camera zooms in on it.
//
// The terminal types a short hello, then keeps a session log: the sections
// you've explored inside the PC, so the monitor mirrors where you've been.
// Booting from the USB stick prints the boot sequence.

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
const FONT = 14 * T
const LINE = 21 * T
const TITLE_BAR = 34 * T
const PAD = 16 * T

const C = {
  text: '#d1d5db',
  dim: '#6b7280',
  green: '#5dff8f',
  blue: '#7dd3fc',
  amber: '#fbbf24',
}

type Segment = [text: string, color: string]
type Line = Segment[]

const prompt = (cmd: string): Line => [
  ['bolt@pc', C.green],
  [':', C.text],
  ['~', C.blue],
  ['$ ', C.text],
  [cmd, C.text],
]

const LABELS: Partial<Record<Focus, string>> = {
  robot: 'Chatted with Bolt        (pump LCD)',
  memory: 'Skills                  (RAM)',
  projects: 'Projects                (GPU display)',
  laptop: 'CV, GitHub & links      (system screen)',
  achievements: 'Achievements            (sensor panel)',
  cat: 'Hobbies & the cat       (PSU shroud)',
  exit: 'Found the way out       (exhaust fan)',
}

const HELLO: Line[] = [
  prompt('./portfolio --hello'),
  [[`Hi, I'm ${profile.name}.`, C.text]],
  [[`${profile.role} · ${profile.location}`, C.dim]],
  [],
  [['  [o_o]/  ', C.blue], ["I'm Bolt. I live inside this PC.", C.text]],
  [['          Boot from the USB stick on top of the case to come in.', C.dim]],
  [],
]

const BOOT: Line[] = [
  prompt('boot --from usb'),
  [['[ OK ] ', C.green], ['Found USB drive "BOOT" (sdb1)', C.text]],
  [['[ OK ] ', C.green], ['Mounting portfolio...', C.text]],
  [['[ OK ] ', C.green], ['Shrinking visitor to 5 cm...', C.text]],
  [['Entering the case →', C.amber]],
]

function sessionLog(visited: Focus[]): Line[] {
  const seen = visited.filter((f) => LABELS[f])
  const lines: Line[] = [prompt('cat session.log')]
  if (seen.length === 0) lines.push([['  (empty: nothing explored inside yet)', C.dim]])
  for (const f of seen) lines.push([['  ✓ ', C.green], [LABELS[f]!, C.text]])
  if (seen.length > 0) lines.push([[`  last seen: ${LABELS[seen[seen.length - 1]]!.split('(')[0].trim()}`, C.dim]])
  lines.push([])
  return lines
}

const CHARS_PER_SECOND = 55
const BOOT_CHARS_PER_SECOND = 90

export interface TerminalState {
  visited: Focus[]
  entering: boolean
}

export function createTerminal() {
  const W = TERMINAL_PX.width * T
  const H = TERMINAL_PX.height * T
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const tex = texture(canvas)
  let start = -1
  let bootStart = -1
  let last = ''

  function update(time: number, state: TerminalState) {
    if (start < 0) start = time
    if (state.entering && bootStart < 0) bootStart = time
    if (!state.entering) bootStart = -1

    const hello = Math.floor((time - start) * CHARS_PER_SECOND)
    const helloTotal = count(HELLO)
    const lines = [...HELLO]
    let shown = Math.min(hello, helloTotal)
    if (hello >= helloTotal) {
      lines.push(...sessionLog(state.visited))
      shown = Infinity
      if (bootStart >= 0) {
        const typed = Math.floor((time - bootStart) * BOOT_CHARS_PER_SECOND)
        lines.push(...BOOT)
        shown = count(lines) - count(BOOT) + typed
      } else {
        lines.push(prompt(''))
      }
    }
    const cursor = Math.floor(time * 2) % 2 === 0
    const key = `${shown}|${cursor}|${state.visited.join()}|${bootStart >= 0}`
    if (key === last) return
    last = key
    paint(lines, shown, cursor)
  }

  function paint(lines: Line[], shown: number, cursor: boolean) {
    // Window: rounded, with a title bar.
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#0c1014'
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 10 * T)
    ctx.fill()
    ctx.fillStyle = '#1a1f26'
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

    // Text, revealed `shown` characters at a time; scrolls to keep the end in view.
    ctx.font = `${FONT}px ${MONO}`
    ctx.textBaseline = 'top'
    const rows = Math.floor((H - TITLE_BAR - PAD * 2) / LINE)
    let left = shown
    const visible: { line: Line; chars: number }[] = []
    for (const line of lines) {
      if (left <= 0 && visible.length > 0) break
      const len = line.reduce((n, [t]) => n + t.length, 0)
      visible.push({ line, chars: Math.min(len, Math.max(0, left)) })
      left -= len
    }
    const first = Math.max(0, visible.length - rows)
    let cx = 0
    let cy = 0
    visible.slice(first).forEach(({ line, chars }, row) => {
      let x = PAD
      const y = TITLE_BAR + PAD + row * LINE
      let remaining = chars
      for (const [text, color] of line) {
        if (remaining <= 0) break
        const part = text.slice(0, remaining)
        ctx.fillStyle = color
        ctx.fillText(part, x, y)
        x += ctx.measureText(part).width
        remaining -= part.length
      }
      cx = x
      cy = y
    })
    if (cursor) {
      ctx.fillStyle = C.green
      ctx.fillRect(cx + 1, cy + 2 * T, FONT * 0.6, FONT)
    }
    tex.needsUpdate = true
  }

  return { texture: tex, update }
}

function count(lines: Line[]) {
  return lines.reduce((n, line) => n + line.reduce((m, [t]) => m + t.length, 0), 0)
}
