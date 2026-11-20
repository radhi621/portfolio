import { RoundedBox } from '@react-three/drei'
import { Clickable } from './Clickable'
import {
  HINGE_OFFSET,
  LAPTOP_BASE,
  LAPTOP_LID,
  LAPTOP_POSITION,
  LID_ROTATION,
  SCREEN,
  SCREEN_LOCAL,
  SCREEN_PX,
} from './layout'
import { LaptopScreen } from '../laptop/LaptopScreen'
import { useStore } from '../store'
import { SurfaceHtml } from './SurfaceHtml'

export function Laptop() {
  const focus = useStore((s) => s.focus)
  const openLaptop = useStore((s) => s.openLaptop)
  const focused = focus === 'laptop'

  return (
    <group position={LAPTOP_POSITION}>
      <Clickable label="Open the laptop" onSelect={() => openLaptop()} disabled={focused}>
        {/* Base */}
        <RoundedBox
          args={[LAPTOP_BASE.width, LAPTOP_BASE.thickness, LAPTOP_BASE.depth]}
          radius={0.015}
          position={[0, LAPTOP_BASE.thickness / 2, 0]}
          castShadow
        >
          <meshStandardMaterial color="#9ca3af" metalness={0.6} roughness={0.35} />
        </RoundedBox>
        {/* Keyboard area */}
        <mesh position={[0, LAPTOP_BASE.thickness + 0.001, -0.08]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.1, 0.42]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
        {/* Trackpad */}
        <mesh position={[0, LAPTOP_BASE.thickness + 0.001, 0.26]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.4, 0.22]} />
          <meshStandardMaterial color="#6b7280" />
        </mesh>

        {/* Lid, rotated around the hinge */}
        <group position={HINGE_OFFSET} rotation={LID_ROTATION}>
          <RoundedBox
            args={[LAPTOP_LID.width, LAPTOP_LID.height, LAPTOP_LID.thickness]}
            radius={0.015}
            position={[0, LAPTOP_LID.height / 2, 0]}
            castShadow
          >
            <meshStandardMaterial color="#9ca3af" metalness={0.6} roughness={0.35} />
          </RoundedBox>
          {/* Black bezel behind the HTML screen */}
          <mesh position={[0, LAPTOP_LID.height / 2, LAPTOP_LID.thickness / 2 + 0.001]}>
            <planeGeometry args={[SCREEN.width + 0.03, SCREEN.height + 0.03]} />
            <meshStandardMaterial color="#0b0b0f" roughness={0.2} userData={{ keepEmissive: true }} />
          </mesh>

          {/* Real HTML rendered on the screen */}
          <SurfaceHtml width={SCREEN.width} px={SCREEN_PX} interactive={focused} position={SCREEN_LOCAL}>
            <LaptopScreen interactive={focused} />
          </SurfaceHtml>
        </group>
      </Clickable>
    </group>
  )
}
