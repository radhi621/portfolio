import { CameraRig } from './CameraRig'
import { Dust } from './Dust'
import { Exterior } from './house/Exterior'
import { Lights } from './Lights'
import { Robot } from './Robot'
import { Bedroom } from './bedroom/Bedroom'
import { INSIDE_SCALE } from './pc/caseLayout'
import { Internals } from './pc/Internals'
import { RgbDriver } from './pc/rgb'
import { useStore } from '../store'

export function Experience() {
  const place = useStore((s) => s.place)
  return (
    <>
      {/* The bedroom the PC stands in (outside), or a dark backdrop (inside) */}
      <Bedroom />
      {place === 'outside' ? <Exterior /> : <CaseInterior />}
      <CameraRig />
    </>
  )
}

/** Inside the PC: the same build you saw through the glass, at mini-drone scale. */
function CaseInterior() {
  return (
    <>
      <RgbDriver />
      <Lights />
      <Dust />
      <group scale={INSIDE_SCALE}>
        <Internals live />
      </group>
      <Robot />
    </>
  )
}
