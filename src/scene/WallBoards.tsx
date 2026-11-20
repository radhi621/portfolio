import { Clickable } from './Clickable'
import { SurfaceHtml } from './SurfaceHtml'
import { ACHIEVEMENTS_FRAME, PROJECTS_BOARD } from './layout'
import { ProjectsContent } from '../boards/ProjectsContent'
import { AchievementsContent } from '../boards/AchievementsContent'
import { useStore } from '../store'

const BOARD_DEPTH = 0.05

/** Cork board with pinned project cards, on the back wall. */
export function ProjectsBoard() {
  const focused = useStore((s) => s.focus === 'projects')
  const focusOn = useStore((s) => s.focusOn)
  const lightsOn = useStore((s) => s.lightsOn)
  const { center, width, height, px } = PROJECTS_BOARD
  const frame = 0.07

  return (
    <group position={[center.x, center.y, center.z - BOARD_DEPTH / 2]}>
      <Clickable label="View projects" onSelect={() => focusOn('projects')} disabled={focused}>
        {/* Wooden frame */}
        <mesh castShadow>
          <boxGeometry args={[width + frame * 2, height + frame * 2, BOARD_DEPTH]} />
          <meshStandardMaterial color="#6b4f3a" />
        </mesh>
        {/* Cork (visible for a split second before the HTML mounts) */}
        <mesh position={[0, 0, BOARD_DEPTH / 2 + 0.001]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial color="#c8a273" />
        </mesh>
      </Clickable>
      <SurfaceHtml
        width={width}
        px={px}
        interactive={focused}
        dimmed={!lightsOn && !focused}
        position={[0, 0, BOARD_DEPTH / 2 + 0.004]}
      >
        <ProjectsContent interactive={focused} />
      </SurfaceHtml>
    </group>
  )
}

/** Framed certificate listing achievements, above the desk. */
export function AchievementsFrame() {
  const focused = useStore((s) => s.focus === 'achievements')
  const focusOn = useStore((s) => s.focusOn)
  const lightsOn = useStore((s) => s.lightsOn)
  const { center, width, height, px } = ACHIEVEMENTS_FRAME
  const frame = 0.06

  return (
    <group position={[center.x, center.y, center.z - BOARD_DEPTH / 2]}>
      <Clickable label="View achievements" onSelect={() => focusOn('achievements')} disabled={focused}>
        <mesh castShadow>
          <boxGeometry args={[width + frame * 2, height + frame * 2, BOARD_DEPTH]} />
          <meshStandardMaterial color="#1f2937" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, BOARD_DEPTH / 2 + 0.001]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial color="#fdf6e3" />
        </mesh>
      </Clickable>
      <SurfaceHtml
        width={width}
        px={px}
        interactive={focused}
        dimmed={!lightsOn && !focused}
        position={[0, 0, BOARD_DEPTH / 2 + 0.004]}
      >
        <AchievementsContent interactive={focused} />
      </SurfaceHtml>
    </group>
  )
}
