import type { ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import { SCREEN_Z, SENSOR_SCREEN, SYSTEM_SCREEN } from './caseLayout'
import { Clickable } from '../Clickable'
import { SurfaceHtml } from '../SurfaceHtml'
import { ACHIEVEMENTS_PX, SYSTEM_PX } from '../layout'
import { AchievementsContent } from '../../boards/AchievementsContent'
import { LaptopScreen } from '../../laptop/LaptopScreen'
import { useStore, type Focus } from '../../store'

// Two small displays screwed to the back plate, right of the motherboard,
// like the ones modern builds use for system info: a 7" "system screen" with
// the CV, GitHub and links tabs, and a sensor panel listing achievements.

const HOUSING = { bezel: 0.45, depth: 1.1 }

export function SystemScreen({ live }: { live: boolean }) {
  const openLaptop = useStore((s) => s.openLaptop)
  return (
    <CaseDisplay
      live={live}
      focus="laptop"
      label="CV, GitHub & links"
      onSelect={() => openLaptop()}
      screen={SYSTEM_SCREEN}
      idle="#061019"
      html={(interactive) => (
        <SurfaceHtml
          width={SYSTEM_SCREEN.width}
          px={SYSTEM_PX}
          interactive={interactive}
          position={[SYSTEM_SCREEN.x, SYSTEM_SCREEN.y, SCREEN_Z + HOUSING.depth + 0.02]}
        >
          <LaptopScreen interactive={interactive} />
        </SurfaceHtml>
      )}
    />
  )
}

export function SensorScreen({ live }: { live: boolean }) {
  const focusOn = useStore((s) => s.focusOn)
  return (
    <CaseDisplay
      live={live}
      focus="achievements"
      label="Achievements"
      onSelect={() => focusOn('achievements')}
      screen={SENSOR_SCREEN}
      idle="#170d02"
      html={(interactive) => (
        <SurfaceHtml
          width={SENSOR_SCREEN.width}
          px={ACHIEVEMENTS_PX}
          interactive={interactive}
          position={[SENSOR_SCREEN.x, SENSOR_SCREEN.y, SCREEN_Z + HOUSING.depth + 0.02]}
        >
          <AchievementsContent interactive={interactive} />
        </SurfaceHtml>
      )}
    />
  )
}

interface CaseDisplayProps {
  live: boolean
  focus: Focus
  label: string
  onSelect: () => void
  screen: { x: number; y: number; width: number; height: number }
  /** Colour of the glass before the HTML shows (and outside, seen through the glass). */
  idle: string
  html: (interactive: boolean) => ReactNode
}

function CaseDisplay({ live, focus, label, onSelect, screen, idle, html }: CaseDisplayProps) {
  const focused = useStore((s) => s.focus === focus)
  const front = SCREEN_Z + HOUSING.depth
  const body = (
    <group>
      <RoundedBox
        args={[screen.width + HOUSING.bezel * 2, screen.height + HOUSING.bezel * 2, HOUSING.depth]}
        radius={0.25}
        position={[screen.x, screen.y, SCREEN_Z + HOUSING.depth / 2]}
        castShadow
      >
        <meshStandardMaterial color="#14161a" roughness={0.3} metalness={0.4} />
      </RoundedBox>
      <mesh position={[screen.x, screen.y, front + 0.01]}>
        <planeGeometry args={[screen.width, screen.height]} />
        <meshBasicMaterial color={live ? '#05070a' : idle} toneMapped={false} />
      </mesh>
    </group>
  )
  return (
    <group>
      {live ? (
        <Clickable label={label} onSelect={onSelect} disabled={focused}>
          {body}
        </Clickable>
      ) : (
        body
      )}
      {live && html(focused)}
    </group>
  )
}
