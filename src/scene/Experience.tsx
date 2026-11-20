import { Bookshelf } from './Bookshelf'
import { CameraRig } from './CameraRig'
import { AchievementsFrame, ProjectsBoard } from './WallBoards'
import { Laptop } from './Laptop'
import { Robot } from './Robot'
import { Room } from './Room'

export function Experience() {
  return (
    <>
      <color attach="background" args={['#14151f']} />
      <fog attach="fog" args={['#14151f', 40, 90]} />

      <hemisphereLight args={['#fff4e6', '#3b3f5c', 0.9]} />
      <directionalLight
        position={[6, 9, 5]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />

      <Room />
      <Bookshelf />
      <ProjectsBoard />
      <AchievementsFrame />
      <Robot />
      <Laptop />
      <CameraRig />
    </>
  )
}
