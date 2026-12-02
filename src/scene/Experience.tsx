import { Atmosphere } from './Atmosphere'
import { Bookshelf } from './Bookshelf'
import { CameraRig } from './CameraRig'
import { Door } from './Door'
import { Exterior } from './house/Exterior'
import { FanVent } from './FanVent'
import { Laptop } from './Laptop'
import { NamePlate } from './NamePlate'
import { Lights } from './Lights'
import { LightSwitch } from './LightSwitch'
import { Pendant } from './Pendant'
import { ReadingCorner } from './ReadingCorner'
import { Robot } from './Robot'
import { Room } from './Room'
import { AchievementsFrame, ProjectsBoard } from './WallBoards'
import { WallClock } from './WallClock'
import { Bedroom } from './bedroom/Bedroom'
import { useStore } from '../store'

export function Experience() {
  const place = useStore((s) => s.place)
  return (
    <>
      {/* The real bedroom the PC stands in (outside), or a dark backdrop (inside) */}
      <Bedroom />
      {place === 'outside' ? <Exterior /> : <RoomInterior />}
      <CameraRig />
    </>
  )
}

/** The room you reach through the floppy door. */
function RoomInterior() {
  return (
    <>
      <Lights />
      <Atmosphere />

      {/* Structure + decor */}
      <Room />
      <FanVent />
      <WallClock />
      <NamePlate />
      <Pendant />
      <ReadingCorner />

      {/* Interactive */}
      <LightSwitch />
      <Door />
      <Bookshelf />
      <ProjectsBoard />
      <AchievementsFrame />
      <Robot />
      <Laptop />
    </>
  )
}
