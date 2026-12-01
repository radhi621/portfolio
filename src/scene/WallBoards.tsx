import { Clickable } from './Clickable'
import { CrtBezel } from './CrtBezel'
import { SurfaceHtml } from './SurfaceHtml'
import { ACHIEVEMENTS_FRAME, PROJECTS_BOARD } from './layout'
import { BEIGE_DARK } from './retro'
import { ProjectsContent } from '../boards/ProjectsContent'
import { AchievementsContent } from '../boards/AchievementsContent'
import { useStore } from '../store'

const BOARD_DEPTH = 0.05

/** Green monitor listing the projects, on the back wall. */
export function ProjectsBoard() {
  const focused = useStore((s) => s.focus === 'projects')
  const focusOn = useStore((s) => s.focusOn)
  const { center, width, height, px } = PROJECTS_BOARD
  const frame = 0.14

  return (
    <group position={[center.x, center.y, center.z - BOARD_DEPTH / 2]}>
      <Clickable label="View projects" onSelect={() => focusOn('projects')} disabled={focused}>
        <mesh castShadow>
          <boxGeometry args={[width + frame * 2, height + frame * 2, BOARD_DEPTH]} />
          <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
        </mesh>
        {/* Dark glass (visible for a split second before the HTML mounts) */}
        <mesh position={[0, 0, BOARD_DEPTH / 2 + 0.001]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial color="#06140c" />
        </mesh>
        <group position-z={BOARD_DEPTH / 2}>
          <CrtBezel width={width} height={height} frame={frame} depth={0.07} />
        </group>
      </Clickable>
      <SurfaceHtml width={width} px={px} interactive={focused} position={[0, 0, BOARD_DEPTH / 2 + 0.004]}>
        <ProjectsContent interactive={focused} />
      </SurfaceHtml>
    </group>
  )
}

/** Small amber monitor listing achievements, above the desk. */
export function AchievementsFrame() {
  const focused = useStore((s) => s.focus === 'achievements')
  const focusOn = useStore((s) => s.focusOn)
  const { center, width, height, px } = ACHIEVEMENTS_FRAME
  const frame = 0.1

  return (
    <group position={[center.x, center.y, center.z - BOARD_DEPTH / 2]}>
      <Clickable label="View achievements" onSelect={() => focusOn('achievements')} disabled={focused}>
        <mesh castShadow>
          <boxGeometry args={[width + frame * 2, height + frame * 2, BOARD_DEPTH]} />
          <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, BOARD_DEPTH / 2 + 0.001]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial color="#170d02" />
        </mesh>
        <group position-z={BOARD_DEPTH / 2}>
          <CrtBezel width={width} height={height} frame={frame} depth={0.06} />
        </group>
      </Clickable>
      <SurfaceHtml width={width} px={px} interactive={focused} position={[0, 0, BOARD_DEPTH / 2 + 0.004]}>
        <AchievementsContent interactive={focused} />
      </SurfaceHtml>
    </group>
  )
}
