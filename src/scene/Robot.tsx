import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Color, MathUtils, MeshStandardMaterial, type Group, type Mesh, type PointLight } from 'three'
import { Clickable } from './Clickable'
import { ROBOT_POSITION, ROBOT_SCALE } from './layout'
import { useStore } from '../store'
import { REDUCED_MOTION } from '../device'

/** Height of the charging dock the robot floats above. */
const DOCK_HEIGHT = 0.07

// Bolt: a little robot made of primitives, in old-PC beige, who lives inside
// the case. He hovers on his dock on top of the PSU shroud (his face also
// shows on the cooler's pump LCD), always turns to face the camera (i.e. the
// visitor), and "talks" (blinking mouth + antenna) while the dialogue or tour
// is running. Modelled at about 2 units tall, then scaled by ROBOT_SCALE.

/** Bolt keeps the old-PC beige: he's the one retro thing in this modern build. */
const BEIGE = '#e6dcc3'
const BEIGE_DARK = '#cfc3a6'
const EYE = { color: '#7dd3fc', emissive: '#38bdf8' }
/** Chest light + antenna ball. */
const ACCENT = { color: '#3b82f6', emissive: '#60a5fa' }

/** Label shown while hovering; also how we know the robot is hovered. */
const LABEL = 'Talk to the robot'
/**
 * Inviting glow over the whole body, in the front door's green and at its pace,
 * so visitors can tell he's the thing to click. It fades out while you talk to him.
 */
const GLOW = { color: new Color('#5dff8f'), rate: 0.8, max: 0.55, hover: 0.75, light: 1.6 }

/** The beige shell, shared by every body part so it all glows together. */
function shellMaterial(color: string) {
  const mat = new MeshStandardMaterial({ color, roughness: 0.6, emissive: GLOW.color, emissiveIntensity: 0 })
  // Drives its own emissive glow (incl. on hover), so Clickable leaves it alone.
  mat.userData.keepEmissive = true
  return mat
}
const SHELL = shellMaterial(BEIGE)
const SHELL_DARK = shellMaterial(BEIGE_DARK)

/** Head height above the robot's origin (dock + hover + neck) in world units, for aiming. */
const HEAD_HEIGHT = (DOCK_HEIGHT + 0.12 + 1.33) * ROBOT_SCALE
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
  const glowLight = useRef<PointLight>(null)
  /** 0..1, eased towards 1 while the robot is waiting to be clicked. */
  const glowOn = useRef(1)

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime
    if (body.current) body.current.position.y = DOCK_HEIGHT + 0.12 + (REDUCED_MOTION ? 0 : Math.sin(t * 1.6) * 0.05)
    // Dock ring "breathes" like a charging indicator.
    if (dockRing.current) dockRing.current.emissiveIntensity = 0.7 + Math.sin(t * 1.2) * 0.5

    const { focus: now, hovered } = useStore.getState()
    glowOn.current = MathUtils.damp(glowOn.current, now === 'overview' ? 1 : 0, 6, delta)
    // A steady glow instead of a pulse for visitors who asked for less motion.
    const wave = REDUCED_MOTION ? 0.6 : (Math.sin(t * Math.PI * 2 * GLOW.rate) + 1) / 2
    const glow = hovered === LABEL ? GLOW.hover : wave * GLOW.max * glowOn.current
    SHELL.emissiveIntensity = glow
    SHELL_DARK.emissiveIntensity = glow
    if (glowLight.current) glowLight.current.intensity = glow * GLOW.light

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
    <group position={ROBOT_POSITION} scale={ROBOT_SCALE}>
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

      {/* Green light spilling onto the dock and floor, in step with the glow */}
      <pointLight
        ref={glowLight}
        position={[0, 1, 0.6]}
        color={GLOW.color}
        intensity={0}
        distance={2.5 * ROBOT_SCALE}
        decay={2}
      />

      <Clickable label={LABEL} onSelect={talkToRobot} disabled={focus === 'robot'}>
        <group ref={body}>
          {/* Base / hover jet */}
          <mesh position={[0, 0.15, 0]} material={SHELL_DARK} castShadow>
            <cylinderGeometry args={[0.22, 0.3, 0.2, 24]} />
          </mesh>

          {/* Torso */}
          <RoundedBox args={[0.8, 0.75, 0.55]} radius={0.12} position={[0, 0.65, 0]} material={SHELL} castShadow />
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
              <mesh position={[0, -0.22, 0]} material={SHELL_DARK} castShadow>
                <capsuleGeometry args={[0.07, 0.35, 4, 12]} />
              </mesh>
            </group>
          ))}

          {/* Head */}
          <group ref={head} position={[0, 1.33, 0]}>
            <RoundedBox args={[0.78, 0.58, 0.6]} radius={0.14} material={SHELL} castShadow />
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
