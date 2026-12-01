import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { MathUtils, Vector3, type Group, type Mesh, type MeshStandardMaterial } from 'three'
import { Clickable } from './Clickable'
import { ScreenAnchor } from './ScreenAnchor'
import { ROBOT_POSITION } from './layout'
import { BEIGE, BEIGE_DARK } from './retro'
import { useStore } from '../store'
import { REDUCED_MOTION } from '../device'
import { robotHintRef } from '../ui/anchors'

/** Height of the charging dock the robot floats above. */
const DOCK_HEIGHT = 0.07
const HINT_POSITION = ROBOT_POSITION.clone().add(new Vector3(0, 2.15 + DOCK_HEIGHT, 0))

// Robot made of primitives, in the old PC's beige. It floats, always turns to face the
// camera (i.e. the visitor), and "talks" (blinking mouth + antenna) while the
// dialogue or tour is running.

const EYE = { color: '#7dd3fc', emissive: '#38bdf8' }
/** Chest light + antenna ball. */
const ACCENT = { color: '#3b82f6', emissive: '#60a5fa' }

/** Head height above the robot's origin (dock + hover + neck), for aiming. */
const HEAD_HEIGHT = DOCK_HEIGHT + 0.12 + 1.33
/** How far the head turns on its own before the body turns to help. */
const MAX_HEAD_YAW = 0.7
const MAX_HEAD_PITCH = 0.5
const TURN_SPEED = 5

/** Shortest signed difference between two angles. */
function angleDelta(from: number, to: number) {
  return MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI
}

/** Frame-rate independent ease of an angle toward a target, the short way round. */
function dampAngle(current: number, target: number, delta: number) {
  return current + angleDelta(current, target) * (1 - Math.exp(-TURN_SPEED * delta))
}

export function Robot() {
  const focus = useStore((s) => s.focus)
  const talking = useStore((s) => s.dialogueNode !== null || s.tourStep !== null)
  const talkToRobot = useStore((s) => s.talkToRobot)

  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const mouth = useRef<Mesh>(null)
  const antenna = useRef<MeshStandardMaterial>(null)
  const dockRing = useRef<MeshStandardMaterial>(null)

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime
    if (body.current) body.current.position.y = DOCK_HEIGHT + 0.12 + (REDUCED_MOTION ? 0 : Math.sin(t * 1.6) * 0.05)
    // Dock ring "breathes" like a charging indicator.
    if (dockRing.current) dockRing.current.emissiveIntensity = 0.7 + Math.sin(t * 1.2) * 0.5

    // Face the camera. The robot faces +z at rest, so the yaw to the camera is
    // atan2(dx, dz). The head takes up to MAX_HEAD_YAW of the turn and the body
    // rotates on its dock for the rest, so he can face you from any angle.
    if (body.current && head.current) {
      const dx = camera.position.x - ROBOT_POSITION.x
      const dz = camera.position.z - ROBOT_POSITION.z
      const dy = camera.position.y - (ROBOT_POSITION.y + HEAD_HEIGHT)
      const yaw = Math.atan2(dx, dz)
      const bodyYaw = Math.sign(yaw) * Math.max(0, Math.abs(yaw) - MAX_HEAD_YAW)
      const headYaw = MathUtils.clamp(angleDelta(bodyYaw, yaw), -MAX_HEAD_YAW, MAX_HEAD_YAW)
      // Negative x-rotation tips the face up, toward a camera above the head.
      const pitch = MathUtils.clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -MAX_HEAD_PITCH, MAX_HEAD_PITCH)

      body.current.rotation.y = dampAngle(body.current.rotation.y, bodyYaw, delta)
      head.current.rotation.y = dampAngle(head.current.rotation.y, headYaw, delta)
      head.current.rotation.x = MathUtils.damp(head.current.rotation.x, pitch, TURN_SPEED, delta)
    }

    if (mouth.current) {
      const open = talking ? 0.4 + Math.abs(Math.sin(t * 14)) * 0.9 : 0.4
      mouth.current.scale.y = MathUtils.damp(mouth.current.scale.y, open, 20, delta)
    }

    if (antenna.current) {
      const speed = talking ? 8 : 2
      antenna.current.emissiveIntensity = 0.6 + Math.sin(t * speed) * 0.5
    }
  })

  return (
    <group position={ROBOT_POSITION}>
      {/* Keeps the HUD's "click me" bubble above the robot's head */}
      <ScreenAnchor position={HINT_POSITION} target={robotHintRef} />

      {/* Charging dock the robot hovers over */}
      <mesh position={[0, DOCK_HEIGHT / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.64, DOCK_HEIGHT, 40]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, DOCK_HEIGHT + 0.001, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.42, 0.48, 48]} />
        <meshStandardMaterial ref={dockRing} color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1} />
      </mesh>
      {/* Shadow blob on the dock stays put while the body floats */}
      <mesh position={[0, DOCK_HEIGHT + 0.002, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.38, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.25} />
      </mesh>

      <Clickable label="Talk to the robot" onSelect={talkToRobot} disabled={focus === 'robot'}>
        <group ref={body}>
          {/* Base / hover jet */}
          <mesh position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.3, 0.2, 24]} />
            <meshStandardMaterial color={BEIGE_DARK} roughness={0.6} />
          </mesh>

          {/* Torso */}
          <RoundedBox args={[0.8, 0.75, 0.55]} radius={0.12} position={[0, 0.65, 0]} castShadow>
            <meshStandardMaterial color={BEIGE} roughness={0.6} />
          </RoundedBox>
          {/* Chest light */}
          <mesh position={[0, 0.7, 0.28]}>
            <circleGeometry args={[0.09, 24]} />
            <meshStandardMaterial
              color={ACCENT.color}
              emissive={ACCENT.emissive}
              emissiveIntensity={0.8}
              userData={{ keepEmissive: true }}
            />
          </mesh>

          {/* Arms */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.48, 0.8, 0]} rotation-z={side * 0.25}>
              <mesh position={[0, -0.22, 0]} castShadow>
                <capsuleGeometry args={[0.07, 0.35, 4, 12]} />
                <meshStandardMaterial color={BEIGE_DARK} roughness={0.6} />
              </mesh>
            </group>
          ))}

          {/* Head */}
          <group ref={head} position={[0, 1.33, 0]}>
            <RoundedBox args={[0.78, 0.58, 0.6]} radius={0.14} castShadow>
              <meshStandardMaterial color={BEIGE} roughness={0.6} />
            </RoundedBox>
            {/* Face screen */}
            <RoundedBox args={[0.62, 0.4, 0.05]} radius={0.06} position={[0, 0, 0.29]}>
              <meshStandardMaterial color="#0f172a" roughness={0.2} />
            </RoundedBox>
            {/* Eyes */}
            {[-0.14, 0.14].map((x) => (
              <mesh key={x} position={[x, 0.05, 0.32]}>
                <circleGeometry args={[0.055, 24]} />
                <meshStandardMaterial color={EYE.color} emissive={EYE.emissive} emissiveIntensity={1.2} userData={{ keepEmissive: true }} />
              </mesh>
            ))}
            {/* Mouth */}
            <mesh ref={mouth} position={[0, -0.09, 0.32]}>
              <planeGeometry args={[0.16, 0.05]} />
              <meshStandardMaterial color={EYE.color} emissive={EYE.emissive} emissiveIntensity={1} userData={{ keepEmissive: true }} />
            </mesh>
            {/* Antenna */}
            <mesh position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.22, 8]} />
              <meshStandardMaterial color="#64748b" />
            </mesh>
            <mesh position={[0, 0.54, 0]}>
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshStandardMaterial
                ref={antenna}
                color={ACCENT.color}
                emissive={ACCENT.emissive}
                userData={{ keepEmissive: true }}
              />
            </mesh>
          </group>
        </group>
      </Clickable>
    </group>
  )
}
