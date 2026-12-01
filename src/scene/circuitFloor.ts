import { CanvasTexture, SRGBColorSpace } from 'three'
import { profile } from '../data/profile'
import { ROOM_SIZE } from './layout'
import { SMALL_SCREEN } from '../device'

// The room's floor is a circuit board. Its copper traces run from the CPU
// (under Bolt) to the things they power, so they're defined here as world-space
// routes: the texture paints them and CircuitBoard sends light pulses along them.

export type Point = [x: number, z: number]

export interface Route {
  points: Point[]
  /** How many parallel traces make up the bus. */
  lines: number
}

export const ROUTES: Route[] = [
  // Computer on the desk
  { lines: 6, points: [[1.25, -0.2], [1.9, -0.85], [1.9, -2.2], [2.4, -2.7], [2.4, -3.4]] },
  // Projects monitor on the back wall
  { lines: 6, points: [[-0.4, -0.85], [-0.4, -2.9], [-1.5, -4], [-1.5, -5]] },
  // Memory rack (skills)
  { lines: 8, points: [[-1.25, -0.2], [-2, -0.95], [-2.9, -0.95], [-4.1, -2.15], [-4.4, -2.15]] },
  // Case fan
  { lines: 4, points: [[-1.25, 0.7], [-3.2, 0.7], [-3.7, 1.2], [-5, 1.2]] },
  // Door
  { lines: 4, points: [[-0.8, 1.65], [-0.8, 2.4], [-2.05, 3.65], [-5, 3.65]] },
  // Battery
  { lines: 4, points: [[1.25, 0.9], [2, 0.9], [3.2, 2.1], [3.2, 2.4]] },
  // Edge connector at the front
  { lines: 6, points: [[0.3, 1.65], [0.3, 3.6], [0.9, 4.2], [0.9, 5]] },
  // LED floor lamp
  { lines: 2, points: [[1.25, 0.2], [3.2, 0.2], [4.45, 1.45]] },
  // Capacitors
  { lines: 2, points: [[-1.25, 0.2], [-3.6, 0.2], [-4.35, -0.55]] },
]

/** Printed white labels: text, position, size in metres. */
const LABELS: { text: string; at: Point; size: number }[] = [
  { text: 'CPU0', at: [-1.2, 1.86], size: 0.2 },
  { text: 'MEM BANK A', at: [-3.75, -3.35], size: 0.2 },
  { text: 'FAN1', at: [-4.6, 0.95], size: 0.17 },
  { text: 'PORT A: QUICK VIEW', at: [-4.7, 4.05], size: 0.17 },
  { text: 'BAT1', at: [2.1, 1.75], size: 0.18 },
  { text: 'LED1', at: [3.6, 1.2], size: 0.16 },
  { text: 'C1 C2 C3', at: [-4.7, 0.5], size: 0.15 },
  { text: `${profile.name.toUpperCase()}  MAINBOARD REV 1.0`, at: [-2.6, 4.78], size: 0.19 },
]

/** Texture size: smaller on phones, to save memory and upload time. */
const SIZE = SMALL_SCREEN ? 1024 : 2048
const PX = SIZE / ROOM_SIZE
/** Line widths and dot sizes below are for 2048 px; this scales them. */
const K = SIZE / 2048
const SPACING = 0.075

/** World x/z (room centred on the origin) to texture pixels. */
const px = (v: number) => (v + ROOM_SIZE / 2) * PX

/** Small seeded PRNG so the board looks the same on every load. */
function random(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Shift a polyline sideways by `d`, keeping its segments parallel (mitred corners). */
function offsetPolyline(points: Point[], d: number): Point[] {
  const normals = points.slice(1).map(([x, z], i): Point => {
    const dx = x - points[i][0]
    const dz = z - points[i][1]
    const length = Math.hypot(dx, dz)
    return [-dz / length, dx / length]
  })
  return points.map(([x, z], i): Point => {
    const a = normals[Math.max(0, i - 1)]
    const b = normals[Math.min(normals.length - 1, i)]
    const k = d / (1 + a[0] * b[0] + a[1] * b[1])
    return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k]
  })
}

function makeCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  return { canvas, ctx: canvas.getContext('2d')! }
}

function strokePolyline(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath()
  points.forEach(([x, z], i) => (i === 0 ? ctx.moveTo(px(x), px(z)) : ctx.lineTo(px(x), px(z))))
  ctx.stroke()
}

/** The board's colours, plus a black-and-green map of the traces for their glow. */
export function makeCircuitTextures() {
  const board = makeCanvas()
  const light = makeCanvas()
  const rand = random(86)

  board.ctx.fillStyle = '#0f5a3e'
  board.ctx.fillRect(0, 0, SIZE, SIZE)
  light.ctx.fillStyle = '#000'
  light.ctx.fillRect(0, 0, SIZE, SIZE)

  // Faint background wiring: short runs with a 45-degree bend.
  board.ctx.strokeStyle = '#0c4d35'
  board.ctx.lineWidth = 5 * K
  for (let i = 0; i < 150; i++) {
    const x = rand() * ROOM_SIZE - ROOM_SIZE / 2
    const z = rand() * ROOM_SIZE - ROOM_SIZE / 2
    const run = 0.3 + rand() * 0.9
    const bend = (0.1 + rand() * 0.3) * (rand() < 0.5 ? 1 : -1)
    const points: Point[] =
      rand() < 0.5
        ? [[x, z], [x + run, z], [x + run + Math.abs(bend), z + bend]]
        : [[x, z], [x, z + run], [x + bend, z + run + Math.abs(bend)]]
    strokePolyline(board.ctx, points)
  }

  // The main buses.
  for (const ctx of [board.ctx, light.ctx]) {
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.lineWidth = 6 * K
    ctx.strokeStyle = ctx === board.ctx ? '#2f9a68' : '#35ff9a'
    for (const { points, lines } of ROUTES) {
      for (let i = 0; i < lines; i++) {
        strokePolyline(ctx, offsetPolyline(points, (i - (lines - 1) / 2) * SPACING))
      }
    }
  }

  // Plated holes scattered over the board.
  const { ctx } = board
  for (let i = 0; i < 260; i++) {
    const x = rand() * SIZE
    const y = rand() * SIZE
    ctx.fillStyle = '#c9a545'
    ctx.beginPath()
    ctx.arc(x, y, 6 * K, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#08281c'
    ctx.beginPath()
    ctx.arc(x, y, 2.8 * K, 0, Math.PI * 2)
    ctx.fill()
  }

  // Silkscreen: part labels and a border.
  ctx.strokeStyle = 'rgba(235,240,230,0.55)'
  ctx.lineWidth = 4 * K
  ctx.strokeRect(30 * K, 30 * K, SIZE - 60 * K, SIZE - 60 * K)
  ctx.fillStyle = 'rgba(240,244,235,0.9)'
  ctx.textBaseline = 'middle'
  for (const { text, at, size } of LABELS) {
    ctx.font = `bold ${Math.round(size * PX)}px "Courier New", Consolas, monospace`
    ctx.fillText(text, px(at[0]), px(at[1]))
  }

  const map = new CanvasTexture(board.canvas)
  const glow = new CanvasTexture(light.canvas)
  for (const texture of [map, glow]) {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
  }
  return { map, glow }
}
