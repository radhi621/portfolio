import { useEffect, useMemo, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CatmullRomCurve3, Vector3 } from 'three'
import { BOARD, FAN_DEPTH, PUMP, RADIATOR, TOP_FANS } from './caseLayout'
import { Fan } from './Fan'
import { createPumpLcd } from './lcd'
import { COLORS } from './palette'
import { rgbGlow } from './rgb'
import { Clickable } from '../Clickable'
import { useStore } from '../../store'

// The 360 mm liquid cooler: a pump block on the CPU with a round LCD (Bolt's
// home: it shows his face, and now and then the CPU's "live" stats), two
// sleeved tubes up to the radiator under the roof, and three RGB fans
// hanging below the radiator.

const PUMP_RING = rgbGlow(0.25)
const PUMP_FRONT = BOARD.z + 0.1 + PUMP.depth

export function Cooler({ live }: { live: boolean }) {
  return (
    <group>
      <Pump live={live} />
      <Tubes />
      <Radiator />
    </group>
  )
}

function Pump({ live }: { live: boolean }) {
  const lcd = useMemo(() => createPumpLcd(), [])
  useEffect(() => () => lcd.texture.dispose(), [lcd])
  const talkToRobot = useStore((s) => s.talkToRobot)
  const focused = useStore((s) => s.focus === 'robot')

  useFrame(({ clock }) => {
    const s = useStore.getState()
    lcd.update(clock.elapsedTime, {
      visited: s.visited,
      talking: s.dialogueNode !== null || s.tourStep !== null,
      rgbOn: s.rgbOn,
    })
  })

  const body: ReactNode = (
    <group position={[PUMP.x, PUMP.y, BOARD.z + 0.1]}>
      <mesh position={[0, 0, PUMP.depth / 2]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[PUMP.radius, PUMP.radius, PUMP.depth, 48]} />
        <meshStandardMaterial color="#1a1d22" roughness={0.3} metalness={0.6} />
      </mesh>
      {/* Brushed metal rim, then the RGB ring and the LCD inside it */}
      <mesh position={[0, 0, PUMP.depth + 0.01]}>
        <ringGeometry args={[PUMP.radius - 0.35, PUMP.radius, 48]} />
        <meshStandardMaterial color="#8d939c" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, PUMP.depth + 0.02]} material={PUMP_RING}>
        <ringGeometry args={[PUMP.radius - 0.6, PUMP.radius - 0.35, 48]} />
      </mesh>
      <mesh position={[0, 0, PUMP.depth + 0.03]}>
        <circleGeometry args={[PUMP.radius - 0.6, 48]} />
        <meshBasicMaterial map={lcd.texture} toneMapped={false} />
      </mesh>
    </group>
  )

  return live ? (
    <Clickable label="Bolt's home — talk to Bolt" onSelect={talkToRobot} disabled={focused}>
      {body}
    </Clickable>
  ) : (
    body
  )
}

/** Two sleeved tubes from the pump's side, curving up to the radiator's end tank. */
function Tubes() {
  const curves = useMemo(
    () =>
      [-0.9, 0.9].map(
        (dz) =>
          new CatmullRomCurve3([
            new Vector3(PUMP.x - PUMP.radius + 0.6, PUMP.y + 1.5, PUMP_FRONT - 1.6 + dz * 0.6),
            new Vector3(PUMP.x - PUMP.radius - 2.2, PUMP.y + 3.5, PUMP_FRONT + dz),
            new Vector3(RADIATOR.left + 3.5, RADIATOR.bottom - 6, RADIATOR.z + 3 + dz),
            new Vector3(RADIATOR.left + 1.6, RADIATOR.bottom - 0.2, RADIATOR.z + 3 + dz),
          ]),
      ),
    [],
  )
  return (
    <>
      {curves.map((curve, i) => (
        <mesh key={i} castShadow>
          <tubeGeometry args={[curve, 40, 0.55, 12, false]} />
          <meshStandardMaterial color={COLORS.cable} roughness={0.85} />
        </mesh>
      ))}
    </>
  )
}

function Radiator() {
  const length = RADIATOR.right - RADIATOR.left
  const thickness = RADIATOR.top - RADIATOR.bottom
  const midX = (RADIATOR.left + RADIATOR.right) / 2
  const midY = (RADIATOR.top + RADIATOR.bottom) / 2
  return (
    <group>
      {/* Core with fins, and the end tanks */}
      <mesh position={[midX, midY, RADIATOR.z]} castShadow>
        <boxGeometry args={[length - 5, thickness, RADIATOR.width]} />
        <meshStandardMaterial color="#202329" roughness={0.6} metalness={0.4} />
      </mesh>
      {[RADIATOR.left + 1.25, RADIATOR.right - 1.25].map((x) => (
        <RoundedBox key={x} args={[2.5, thickness + 0.4, RADIATOR.width + 0.4]} radius={0.3} position={[x, midY, RADIATOR.z]}>
          <meshStandardMaterial color={COLORS.plastic} roughness={0.4} metalness={0.3} />
        </RoundedBox>
      ))}
      {/* Fans hanging below, blowing up through the radiator and out of the roof */}
      {TOP_FANS.map((x, i) => (
        <Fan
          key={x}
          hue={0.3 + i * 0.08}
          position={[x, RADIATOR.bottom - FAN_DEPTH / 2, RADIATOR.z]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      ))}
    </group>
  )
}
