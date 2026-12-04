import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MathUtils, Vector3, type HemisphereLight, type PointLight } from 'three'
import { inside } from './pc/caseLayout'
import { rgbColor } from './pc/rgb'
import { useStore } from '../store'
import { SHADOW_MAP_SIZE } from '../device'

// Lighting inside the case: a cool key light from the glass side, a soft
// ambient fill, and coloured light spilling from the RGB parts (front fans,
// top fans, under the GPU) that follows the RGB cycle. In stealth mode the
// RGB spill turns white and the ambient lifts a little, for a clean look.

/** Where the RGB spill comes from, and which part's hue it follows. */
const SPILLS = [
  { position: new Vector3(...inside(18, 30, 2)), hue: 0.08 },
  { position: new Vector3(...inside(0, 40, -2)), hue: 0.38 },
  { position: new Vector3(...inside(-6, 13, 9)), hue: 0.5 },
]
const SPILL = { rgb: 2.6, stealth: 1.4 }
const AMBIENT = { rgb: 0.5, stealth: 0.75 }

export function Lights() {
  const rgbOn = useStore((s) => s.rgbOn)
  const hemi = useRef<HemisphereLight>(null)
  const spills = useRef<(PointLight | null)[]>([])
  const color = useMemo(() => new Color(), [])

  useFrame((_, delta) => {
    if (hemi.current) hemi.current.intensity = MathUtils.damp(hemi.current.intensity, rgbOn ? AMBIENT.rgb : AMBIENT.stealth, 4, delta)
    SPILLS.forEach(({ hue }, i) => {
      const light = spills.current[i]
      if (!light) return
      light.color.copy(rgbColor(hue, color, 0.6))
      light.intensity = MathUtils.damp(light.intensity, rgbOn ? SPILL.rgb : SPILL.stealth, 4, delta)
    })
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={['#dfe8ff', '#0b0d12', AMBIENT.rgb]} />
      <directionalLight
        position={[3, 10, 9]}
        intensity={1.3}
        color="#eef3ff"
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={7}
        shadow-camera-bottom={-3}
        shadow-camera-far={30}
        shadow-bias={-0.0005}
      />
      {SPILLS.map(({ position }, i) => (
        <pointLight
          key={i}
          ref={(l) => {
            spills.current[i] = l
          }}
          position={position}
          intensity={SPILL.rgb}
          distance={6}
          decay={1.6}
        />
      ))}
    </>
  )
}
