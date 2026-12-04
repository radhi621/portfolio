import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CM, MONITOR, SCREEN, SCREEN_CENTER, TERMINAL } from './deskLayout'
import { createTerminal, createWallpaper } from './desktop'
import { Clickable } from '../Clickable'
import { useStore } from '../../store'

// A 27" monitor at real size: 61 × 37 cm panel with 8 mm bezels, on a
// slim aluminium stand. Its screen is a real-scale desktop with a working
// terminal (see desktop.ts and shell.ts). Click it to lean in and type.

const ALU = { color: '#8d939c', metalness: 0.85, roughness: 0.3 }

export function Monitor() {
  const focused = useStore((s) => s.focus === 'monitor')
  const focusMonitor = useStore((s) => s.focusMonitor)
  const wallpaper = useMemo(() => createWallpaper(), [])
  const terminal = useMemo(() => createTerminal(), [])
  useEffect(
    () => () => {
      wallpaper.texture.dispose()
      terminal.texture.dispose()
    },
    [wallpaper, terminal],
  )
  useFrame(({ clock }) => {
    const s = useStore.getState()
    wallpaper.update(new Date())
    terminal.update(clock.elapsedTime, s.entering, { focused: s.focus === 'monitor' })
  })

  const { panel } = MONITOR
  const panelY = MONITOR.lift + panel.height / 2
  const panelZ = MONITOR.z - panel.depth / 2
  const back = MONITOR.z - panel.depth

  return (
    <Clickable label={focused ? 'Back' : 'Lean in and use the terminal'} onSelect={focusMonitor} disabled={focused}>
      <group>
        {/* Stand: a flat foot and a slim column up to the back of the panel */}
        <RoundedBox args={[24 * CM, 1.2 * CM, 19 * CM]} radius={0.06} position={[MONITOR.x, 0.6 * CM, back - 6 * CM]} castShadow receiveShadow>
          <meshStandardMaterial {...ALU} />
        </RoundedBox>
        <RoundedBox args={[5 * CM, panelY, 2.2 * CM]} radius={0.08} position={[MONITOR.x, panelY / 2, back - 4.5 * CM]} castShadow>
          <meshStandardMaterial {...ALU} />
        </RoundedBox>
        {/* Electronics hump on the back */}
        <RoundedBox args={[panel.width * 0.6, panel.height * 0.55, 3 * CM]} radius={0.15} position={[MONITOR.x, panelY, back - 1.4 * CM]} castShadow>
          <meshStandardMaterial color="#1b1d21" roughness={0.5} metalness={0.3} />
        </RoundedBox>

        {/* Panel and screen */}
        <RoundedBox args={[panel.width, panel.height, panel.depth]} radius={0.05} position={[MONITOR.x, panelY, panelZ]} castShadow receiveShadow>
          <meshStandardMaterial color="#0c0d10" roughness={0.35} metalness={0.3} />
        </RoundedBox>
        <mesh position={SCREEN_CENTER}>
          <planeGeometry args={[SCREEN.width, SCREEN.height]} />
          <meshBasicMaterial map={wallpaper.texture} toneMapped={false} />
        </mesh>
        <mesh position={TERMINAL.center}>
          <planeGeometry args={[TERMINAL.width, TERMINAL.height]} />
          <meshBasicMaterial map={terminal.texture} transparent toneMapped={false} />
        </mesh>
        {/* Small white power light under the bottom bezel */}
        <mesh position={[MONITOR.x + panel.width / 2 - 3 * CM, MONITOR.lift + 0.6 * CM, MONITOR.z + 0.003]}>
          <circleGeometry args={[0.25 * CM, 12]} />
          <meshBasicMaterial color="#e6f0ff" toneMapped={false} />
        </mesh>
      </group>
    </Clickable>
  )
}
