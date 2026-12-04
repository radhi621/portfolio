import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Focus } from '../../store'

// The little LCDs inside the case, painted on canvases:
// - the liquid cooler's round pump screen: Bolt's face (he lives here), which
//   blinks and every few seconds swaps to "live" CPU stats;
// - a stats strip along the graphics card.
// The stats are playful: they warm up as the visitor explores more sections.

/** Every section there is to see inside (for "explored 3/7"). */
export const SECTIONS: Focus[] = ['robot', 'memory', 'projects', 'laptop', 'achievements', 'cat', 'exit']

const GREEN = '#5dff8f'
const MONO = '"JetBrains Mono", "Cascadia Mono", Consolas, monospace'

export interface LcdState {
  visited: Focus[]
  talking: boolean
  rgbOn: boolean
}

function explored(visited: Focus[]) {
  return visited.filter((f) => SECTIONS.includes(f)).length
}

function makeTexture(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** How long the pump shows the face, then the stats, in seconds. */
const FACE_SECONDS = 7
const STATS_SECONDS = 3.5

export function createPumpLcd() {
  const SIZE = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')!
  const texture = makeTexture(canvas)
  let last = ''

  function update(time: number, state: LcdState) {
    const cycle = time % (FACE_SECONDS + STATS_SECONDS)
    const showStats = cycle > FACE_SECONDS && !state.talking
    const blink = !showStats && time % 4.2 < 0.14
    const mouth = state.talking ? Math.floor(time * 12) % 2 : 0
    const count = explored(state.visited)
    // Only repaint when something visible changed.
    const key = `${showStats}${blink}${mouth}${count}${state.rgbOn}`
    if (key === last) return
    last = key

    const c = SIZE / 2
    const bg = ctx.createRadialGradient(c, c, 10, c, c, c)
    bg.addColorStop(0, '#0e1a22')
    bg.addColorStop(1, '#04070a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, SIZE, SIZE)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (showStats) {
      const temp = 36 + count * 6
      ctx.fillStyle = '#8b98a8'
      ctx.font = `bold 22px ${MONO}`
      ctx.fillText('CPU', c, 62)
      ctx.fillStyle = state.rgbOn ? GREEN : '#e6f0ff'
      ctx.font = `bold 72px ${MONO}`
      ctx.fillText(`${temp}°`, c, 122)
      ctx.fillStyle = '#c9d4e0'
      ctx.font = `20px ${MONO}`
      ctx.fillText(`${(3.6 + count * 0.2).toFixed(1)} GHz`, c, 172)
      ctx.fillStyle = '#6b7684'
      ctx.font = `16px ${MONO}`
      ctx.fillText(`explored ${count}/${SECTIONS.length}`, c, 204)
    } else {
      // Bolt's face: two rounded eyes and a little mouth, in his blue.
      ctx.fillStyle = '#7dd3fc'
      ctx.shadowColor = '#38bdf8'
      ctx.shadowBlur = 18
      for (const x of [c - 44, c + 44]) {
        const h = blink ? 6 : 46
        ctx.beginPath()
        ctx.roundRect(x - 18, c - 18 - h / 2, 36, h, 14)
        ctx.fill()
      }
      ctx.beginPath()
      ctx.roundRect(c - 26, c + 44, 52, mouth ? 18 : 8, 5)
      ctx.fill()
      ctx.shadowBlur = 0
    }
    texture.needsUpdate = true
  }

  return { texture, update }
}

export function createGpuStrip() {
  const W = 512
  const H = 48
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const texture = makeTexture(canvas)
  let last = -1

  function update(visited: Focus[]) {
    const count = explored(visited)
    if (count === last) return
    last = count
    ctx.fillStyle = '#05080b'
    ctx.fillRect(0, 0, W, H)
    ctx.font = `bold 22px ${MONO}`
    ctx.textBaseline = 'middle'
    ctx.fillStyle = GREEN
    ctx.fillText(`GPU ${48 + count * 4}°C`, 16, H / 2)
    ctx.fillStyle = '#c9d4e0'
    ctx.fillText(`${(1.9 + count * 0.12).toFixed(2)} GHz`, 186, H / 2)
    ctx.fillStyle = '#6b7684'
    ctx.textAlign = 'right'
    ctx.fillText(`${count}/${SECTIONS.length}`, W - 16, H / 2)
    ctx.textAlign = 'left'
    texture.needsUpdate = true
  }

  return { texture, update }
}
