import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import {
  CanvasTexture,
  MathUtils,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from 'three'
import { Clickable } from '../Clickable'
import { profile } from '../../data/profile'
import { useStore } from '../../store'
import { BEIGE, BEIGE_DARK, PRINTER } from './houseLayout'

// A dot-matrix printer beside the house. Click it: fan-fold paper feeds out
// with the CV's header printed on it, the busy light flickers, then the CV PDF
// downloads (profile.cvPdf) and the page feeds back in.

const BODY = { width: 2.3, height: 0.72, depth: 1.45 }
/** Paper: width, full length when printed, and how much sticks out at rest. */
const PAPER = { width: 1.5, length: 1.9, rest: 0.22 }
/** The paper leans back as it comes out of the slot. */
const PAPER_LEAN = 0.38
const SLOT_Z = -0.25
const PRINT_SECONDS = 1.6
/** How long the printed page stays out after the download starts. */
const HOLD_SECONDS = 3

const PANEL_TEXT = new MeshStandardMaterial({ color: '#4b4436' })
PANEL_TEXT.userData.keepEmissive = true

export function Printer() {
  // In the store, so the keyboard menu can start a print too.
  const printing = useStore((s) => s.printing)
  const printCv = useStore((s) => s.printCv)
  const finishPrint = useStore((s) => s.finishPrint)
  const paper = useMemo(() => makePaperTexture(), [])
  useEffect(() => () => paper.dispose(), [paper])
  // Origin at the bottom edge, so scaling grows the page up out of the slot.
  const sheetShape = useMemo(() => new PlaneGeometry(PAPER.width, PAPER.length).translate(0, PAPER.length / 2, 0), [])
  useEffect(() => () => sheetShape.dispose(), [sheetShape])

  const sheet = useRef<Mesh>(null)
  const head = useRef<Group>(null)
  const busy = useRef<MeshBasicMaterial>(null)
  /** How much paper is out, in metres. */
  const out = useRef(PAPER.rest)
  const started = useRef(0)
  /** True while the printed page is out (until it feeds back in). */
  const held = useRef(false)

  // When the paper has fed out, hand over the real file.
  useEffect(() => {
    if (!printing) return
    const id = setTimeout(() => {
      downloadCv()
      finishPrint()
    }, PRINT_SECONDS * 1000)
    return () => clearTimeout(id)
  }, [printing, finishPrint])

  // A few seconds after printing, the page feeds back in.
  useEffect(() => {
    if (printing || !held.current) return
    const id = setTimeout(() => (held.current = false), HOLD_SECONDS * 1000)
    return () => clearTimeout(id)
  }, [printing])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    // A new print: start the page from the slot and keep it out afterwards.
    if (printing && started.current === 0) {
      started.current = t
      out.current = PAPER.rest
      held.current = true
    }
    if (!printing) started.current = 0
    const progress = printing ? MathUtils.clamp((t - started.current) / PRINT_SECONDS, 0, 1) : 1

    // Feed out while printing, stay out for a moment, then slowly feed back in.
    const full = PAPER.rest + progress * (PAPER.length - PAPER.rest)
    const target = printing || held.current ? full : PAPER.rest
    out.current = MathUtils.damp(out.current, target, printing ? 12 : 2, delta)
    if (sheet.current) {
      const shown = out.current / PAPER.length
      sheet.current.scale.y = shown
      // Show the top of the page at the tip, so the header comes out first.
      paper.repeat.set(1, shown)
      paper.offset.set(0, 1 - shown)
    }
    // Print head darts left and right while printing.
    if (head.current) head.current.position.x = printing ? Math.sin(t * 18) * 0.55 : 0
    if (busy.current) busy.current.color.set(printing && Math.sin(t * 30) > 0 ? '#fbbf24' : '#3a2a0a')
  })

  return (
    <group position={PRINTER.position} rotation-y={PRINTER.rotationY}>
      <Clickable label="Print my CV (PDF)" onSelect={printCv} disabled={printing}>
        {/* Body */}
        <RoundedBox
          args={[BODY.width, BODY.height, BODY.depth]}
          radius={0.08}
          position={[0, BODY.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={BEIGE} roughness={0.8} />
        </RoundedBox>
        {/* Smoked cover over the print head */}
        <mesh position={[0, BODY.height + 0.06, 0.12]} castShadow>
          <boxGeometry args={[BODY.width - 0.35, 0.12, 0.55]} />
          <meshStandardMaterial color="#3a3833" transparent opacity={0.7} roughness={0.2} />
        </mesh>
        <group ref={head} position={[0, BODY.height + 0.05, 0.12]}>
          <mesh>
            <boxGeometry args={[0.18, 0.08, 0.2]} />
            <meshStandardMaterial color="#2a2722" />
          </mesh>
        </group>
        {/* Platen knob on the side */}
        <mesh position={[BODY.width / 2 + 0.04, BODY.height * 0.7, SLOT_Z]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.12, 0.12, 0.1, 20]} />
          <meshStandardMaterial color="#3a3833" />
        </mesh>

        {/* Control panel on the front: label, online and busy lights */}
        <group position={[0, BODY.height * 0.55, BODY.depth / 2 + 0.002]}>
          <Suspense fallback={null}>
            <Text
              position={[-0.95, 0, 0]}
              fontSize={0.13}
              letterSpacing={0.08}
              material={PANEL_TEXT}
              anchorX="left"
              anchorY="middle"
            >
              PRINT CV
            </Text>
          </Suspense>
          <mesh position={[0.55, 0, 0.005]}>
            <circleGeometry args={[0.045, 16]} />
            <meshBasicMaterial color="#4ade80" toneMapped={false} />
          </mesh>
          <mesh position={[0.75, 0, 0.005]}>
            <circleGeometry args={[0.045, 16]} />
            <meshBasicMaterial ref={busy} color="#3a2a0a" toneMapped={false} />
          </mesh>
          <mesh position={[0.95, 0, 0.02]}>
            <boxGeometry args={[0.14, 0.09, 0.04]} />
            <meshStandardMaterial color={BEIGE_DARK} />
          </mesh>
        </group>

        {/* Fan-fold paper coming out of the slot, leaning back */}
        <group position={[0, BODY.height + 0.02, SLOT_Z]} rotation-x={-PAPER_LEAN}>
          <mesh ref={sheet} geometry={sheetShape} castShadow>
            <meshStandardMaterial map={paper} side={2} roughness={0.9} />
          </mesh>
        </group>
      </Clickable>

      {/* Stack of blank fan-fold paper behind it */}
      <mesh position={[0, 0.2, -BODY.depth / 2 - 0.55]} castShadow receiveShadow>
        <boxGeometry args={[PAPER.width, 0.4, 0.9]} />
        <meshStandardMaterial color="#f4f1e6" roughness={0.95} />
      </mesh>
    </group>
  )
}

/** Start a real download of the CV, like the Download PDF buttons elsewhere. */
function downloadCv() {
  const link = document.createElement('a')
  link.href = profile.cvPdf
  link.download = ''
  link.rel = 'noreferrer'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

/** Green-bar fan-fold paper with tractor holes and the CV header printed on it. */
function makePaperTexture() {
  const W = 512
  const H = Math.round((W * PAPER.length) / PAPER.width)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#fbfaf4'
  ctx.fillRect(0, 0, W, H)
  // Pale green bands
  ctx.fillStyle = '#dff0df'
  for (let y = 70; y < H; y += 72) ctx.fillRect(36, y, W - 72, 36)
  // Tractor holes down both edges, and the perforation lines beside them
  ctx.fillStyle = '#d9d5c7'
  for (let y = 14; y < H; y += 26) {
    for (const x of [16, W - 16]) {
      ctx.beginPath()
      ctx.arc(x, y, 6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.strokeStyle = '#d9d5c7'
  ctx.setLineDash([4, 4])
  for (const x of [32, W - 32]) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }

  // Printed text, a bit grainy like a dot-matrix head.
  const lines = [
    '** CURRICULUM VITAE **',
    '',
    profile.name.toUpperCase(),
    profile.role,
    profile.location,
    '',
    ...profile.experience.slice(0, 3).map((job) => `- ${job.title}, ${job.company}`),
    '',
    'Full PDF downloading...',
  ]
  ctx.fillStyle = '#26262b'
  ctx.textBaseline = 'top'
  lines.forEach((line, i) => {
    ctx.font = i === 0 || i === 2 ? 'bold 26px "Courier New", monospace' : '21px "Courier New", monospace'
    ctx.fillText(line, 52, 60 + i * 36, W - 104)
  })

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
