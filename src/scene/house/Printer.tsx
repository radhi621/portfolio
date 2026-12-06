import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import { TEXT_FONT } from '../fonts'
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
import { PRINT_SECONDS, useStore } from '../../store'
import { PRINTER } from './deskLayout'

const CHASSIS = '#17191d'
const CHASSIS_TRIM = '#24272d'
const CHASSIS_DEEP = '#0b0c0f'
/** The model is built small; this brings it to a compact printer's real size (about 33 × 25 cm). */
const SCALE = 1.9

// A compact black printer on the desk. Click it: a crisp white page feeds
// out with the CV's header printed on it, the busy light flickers, then the CV
// PDF downloads (profile.cvPdf) and the page feeds back in.

const BODY = { width: 2.3, height: 0.72, depth: 1.45 }
/** Paper: width, full length when printed, and how much sticks out at rest. */
const PAPER = { width: 1.5, length: 1.9, rest: 0.22 }
/** The paper leans back as it comes out of the slot. */
const PAPER_LEAN = 0.38
const SLOT_Z = -0.25
/** How long the printed page stays out after the download starts. */
const HOLD_SECONDS = 3

const PANEL_TEXT = new MeshStandardMaterial({ color: '#9aa1ab' })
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
    <group position={PRINTER.position} rotation-y={PRINTER.rotationY} scale={SCALE}>
      <Clickable label="Print my CV (PDF)" onSelect={printCv} disabled={printing}>
        {/* Body */}
        <RoundedBox
          args={[BODY.width, BODY.height, BODY.depth]}
          radius={0.08}
          position={[0, BODY.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={CHASSIS} roughness={0.4} metalness={0.3} />
        </RoundedBox>
        {/* Glossy smoked lid over the print head */}
        <mesh position={[0, BODY.height + 0.06, 0.12]} castShadow>
          <boxGeometry args={[BODY.width - 0.35, 0.12, 0.55]} />
          <meshStandardMaterial color="#0c0d10" transparent opacity={0.8} roughness={0.08} metalness={0.4} />
        </mesh>
        <group ref={head} position={[0, BODY.height + 0.05, 0.12]}>
          <mesh>
            <boxGeometry args={[0.18, 0.08, 0.2]} />
            <meshStandardMaterial color={CHASSIS_DEEP} />
          </mesh>
        </group>
        {/* Platen knob on the side */}
        <mesh position={[BODY.width / 2 + 0.04, BODY.height * 0.7, SLOT_Z]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.12, 0.12, 0.1, 20]} />
          <meshStandardMaterial color={CHASSIS_TRIM} />
        </mesh>

        {/* Control panel on the front: label, online and busy lights */}
        <group position={[0, BODY.height * 0.55, BODY.depth / 2 + 0.002]}>
          <Suspense fallback={null}>
            <Text font={TEXT_FONT}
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
            <meshStandardMaterial color={CHASSIS_TRIM} roughness={0.3} metalness={0.5} />
          </mesh>
        </group>

        {/* Fan-fold paper coming out of the slot, leaning back */}
        <group position={[0, BODY.height + 0.02, SLOT_Z]} rotation-x={-PAPER_LEAN}>
          <mesh ref={sheet} geometry={sheetShape} castShadow>
            <meshStandardMaterial map={paper} side={2} roughness={0.9} />
          </mesh>
        </group>
      </Clickable>

      {/* Stack of blank paper behind it */}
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

/** A clean white page with the CV's header, typeset like a modern résumé. */
function makePaperTexture() {
  const W = 512
  const H = Math.round((W * PAPER.length) / PAPER.width)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const SANS = 'system-ui, "Segoe UI", Helvetica, Arial, sans-serif'

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)
  // Accent bar across the top
  ctx.fillStyle = '#16a34a'
  ctx.fillRect(0, 0, W, 14)

  ctx.textBaseline = 'top'
  ctx.fillStyle = '#111827'
  ctx.font = `bold 34px ${SANS}`
  ctx.fillText(profile.name, 44, 54, W - 88)
  ctx.fillStyle = '#16a34a'
  ctx.font = `600 20px ${SANS}`
  ctx.fillText(profile.role, 44, 100, W - 88)
  ctx.fillStyle = '#6b7280'
  ctx.font = `17px ${SANS}`
  ctx.fillText(profile.location, 44, 130, W - 88)

  ctx.fillStyle = '#e5e7eb'
  ctx.fillRect(44, 170, W - 88, 2)
  ctx.fillStyle = '#111827'
  ctx.font = `bold 16px ${SANS}`
  ctx.fillText('EXPERIENCE', 44, 190)
  ctx.font = `17px ${SANS}`
  profile.experience.slice(0, 3).forEach((job, i) => {
    ctx.fillStyle = '#111827'
    ctx.fillText(job.title, 44, 222 + i * 58, W - 88)
    ctx.fillStyle = '#6b7280'
    ctx.fillText(job.company, 44, 244 + i * 58, W - 88)
  })

  // Grey placeholder lines for the rest of the page
  ctx.fillStyle = '#eceef1'
  for (let y = 420; y < H - 80; y += 26) ctx.fillRect(44, y, (W - 88) * (0.6 + ((y * 7) % 40) / 100), 9)

  ctx.fillStyle = '#9ca3af'
  ctx.font = `italic 15px ${SANS}`
  ctx.fillText('Full PDF downloading...', 44, H - 50)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
