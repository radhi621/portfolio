import { CaseWalls } from './CaseWalls'
import { Cooler } from './Cooler'
import { Gpu } from './Gpu'
import { Memory } from './Memory'
import { Motherboard } from './Motherboard'
import { SensorScreen, SystemScreen } from './Screens'
import { Shroud } from './Shroud'

/**
 * Everything inside the PC case, in case-local centimetres (see caseLayout).
 * `live` is the explorable version inside: parts are clickable and the
 * screens show real HTML. Without it, it's the same build seen through the
 * tower's glass panel outside: just looks, nothing to click.
 */
export function Internals({ live }: { live: boolean }) {
  return (
    <group>
      <CaseWalls live={live} />
      <Motherboard />
      <Cooler live={live} />
      <Memory live={live} />
      <Gpu live={live} />
      <SystemScreen live={live} />
      <SensorScreen live={live} />
      <Shroud live={live} />
    </group>
  )
}
