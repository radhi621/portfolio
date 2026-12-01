import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  MathUtils,
  Vector3,
  type DirectionalLight,
  type HemisphereLight,
  type MeshStandardMaterial,
  type PointLight,
} from 'three'
import { FLOOR_LAMP_BULB, getLaptopScreen, LAMP_BULB, PENDANT_BULB, WINDOW } from './layout'
import { SKY, useSkyPhase } from '../sky'
import { useStore } from '../store'
import { SHADOW_MAP_SIZE } from '../device'

// All scene lighting. The wall switch controls the pendant (the "room light")
// and the general brightness; with it off, the desk lamp and floor lamp take
// over and the screens glow. Every light eases toward its target, so switching
// fades smoothly. The window light follows the visitor's local time instead.

const DAY = { hemi: 0.75, sun: 1.6, desk: 1.5, screen: 0, pendant: 1.6, floor: 0.5 }
const NIGHT = { hemi: 0.08, sun: 0, desk: 4, screen: 1.2, pendant: 0, floor: 3 }
/** Bulb glow (emissive intensity) for each lamp, lights on / off. */
const BULB_ON = { desk: 0.6, pendant: 3, floor: 0.8 }
const BULB_OFF = { desk: 3, pendant: 0.05, floor: 3 }
const FADE_SPEED = 5

type Lamp = 'desk' | 'pendant' | 'floor'
const LAMPS: { id: Lamp; position: Vector3; radius: number; color: string; distance: number }[] = [
  { id: 'desk', position: LAMP_BULB, radius: 0.045, color: '#ffd8a8', distance: 4 },
  { id: 'pendant', position: PENDANT_BULB, radius: 0.07, color: '#ffe2b8', distance: 9 },
  { id: 'floor', position: FLOOR_LAMP_BULB, radius: 0.06, color: '#ffcf96', distance: 5 },
]

export function Lights() {
  const lightsOn = useStore((s) => s.lightsOn)
  const hemi = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const screen = useRef<PointLight>(null)
  const lamps = useRef<Partial<Record<Lamp, PointLight | null>>>({})
  const bulbs = useRef<Partial<Record<Lamp, MeshStandardMaterial | null>>>({})

  // A soft green glow just in front of the computer's screen.
  const screenGlow = useMemo(() => {
    const { center, normal } = getLaptopScreen()
    return center.clone().addScaledVector(normal, 0.35)
  }, [])

  // Daylight, sunset glow or moonlight through the fan opening, following local time.
  const windowLight = SKY[useSkyPhase()].windowLight

  useFrame((_, delta) => {
    const t = lightsOn ? DAY : NIGHT
    const b = lightsOn ? BULB_ON : BULB_OFF
    const ease = (current: number, target: number) => MathUtils.damp(current, target, FADE_SPEED, delta)
    if (hemi.current) hemi.current.intensity = ease(hemi.current.intensity, t.hemi)
    if (sun.current) sun.current.intensity = ease(sun.current.intensity, t.sun)
    if (screen.current) screen.current.intensity = ease(screen.current.intensity, t.screen)
    for (const { id } of LAMPS) {
      const light = lamps.current[id]
      const bulb = bulbs.current[id]
      if (light) light.intensity = ease(light.intensity, t[id])
      if (bulb) bulb.emissiveIntensity = ease(bulb.emissiveIntensity, b[id])
    }
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={['#fff4e6', '#3b3f5c', DAY.hemi]} />
      <directionalLight
        ref={sun}
        position={[6, 9, 5]}
        intensity={DAY.sun}
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />
      <pointLight ref={screen} position={screenGlow} intensity={DAY.screen} distance={2.5} color="#5dff8f" />
      <pointLight
        position={[WINDOW.center.x + 1, WINDOW.center.y, WINDOW.center.z]}
        intensity={windowLight.intensity}
        distance={6}
        decay={1.5}
        color={windowLight.color}
      />

      {LAMPS.map(({ id, position, radius, color, distance }) => (
        <group key={id}>
          <pointLight
            ref={(l) => {
              lamps.current[id] = l
            }}
            position={position}
            intensity={DAY[id]}
            distance={distance}
            decay={1.5}
            color={color}
          />
          {/* Visible bulb */}
          <mesh position={position}>
            <sphereGeometry args={[radius, 16, 16]} />
            <meshStandardMaterial
              ref={(m) => {
                bulbs.current[id] = m
              }}
              color="#fff7e0"
              emissive={color}
              emissiveIntensity={BULB_ON[id]}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}
