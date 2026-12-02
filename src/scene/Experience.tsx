import { Atmosphere } from './Atmosphere'
import { Bookshelf } from './Bookshelf'
import { CameraRig } from './CameraRig'
import { Door } from './Door'
import { Ground } from './Ground'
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
import { SkyDome } from './SkyDome'
import { AchievementsFrame, ProjectsBoard } from './WallBoards'
import { WallClock } from './WallClock'
import { useStore } from '../store'

export function Experience() {
  const place = useStore((s) => s.place)
  return (
    <>
      {/* The sky is a 3D dome around the camera, so its horizon lines up with the ground. */}
      <SkyDome />
      <Ground />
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
