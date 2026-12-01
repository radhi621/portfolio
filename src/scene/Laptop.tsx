import { useMemo } from 'react'
import { Instance, Instances, RoundedBox } from '@react-three/drei'
import { Clickable } from './Clickable'
import { CrtBezel } from './CrtBezel'
import { HINGE_OFFSET, LAPTOP_POSITION, LID_ROTATION, SCREEN, SCREEN_LOCAL, SCREEN_PX } from './layout'
import { BEIGE, BEIGE_DARK, BEZEL_DARK } from './retro'
import { LaptopScreen } from '../laptop/LaptopScreen'
import { useStore } from '../store'
import { SurfaceHtml } from './SurfaceHtml'

// The computer on the desk: a small CRT monitor, keyboard and mouse. (It
// started out as a laptop, so the store, layout and tour still call it that;
// the screen sits where the laptop's lid was.)

const FRAME = 0.12
const SHELL = { width: SCREEN.width + FRAME * 2, height: SCREEN.height + FRAME * 2, depth: 0.3 }

export function Laptop() {
  const focus = useStore((s) => s.focus)
  const openLaptop = useStore((s) => s.openLaptop)
  const focused = focus === 'laptop'

  return (
    <group position={LAPTOP_POSITION}>
      <Clickable label="Use the computer" onSelect={() => openLaptop()} disabled={focused}>
        <Keyboard />
        {/* Mouse */}
        <mesh position={[0.76, 0.035, 0.2]} scale={[0.07, 0.035, 0.1]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={BEIGE} roughness={0.75} />
        </mesh>

        {/* Foot under the monitor */}
        <mesh position={[0, 0.03, HINGE_OFFSET.z - 0.1]} castShadow>
          <boxGeometry args={[0.8, 0.06, 0.4]} />
          <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
        </mesh>

        {/* Monitor, leaning back around the old hinge */}
        <group position={HINGE_OFFSET} rotation={LID_ROTATION}>
          <group position={SCREEN_LOCAL}>
            <RoundedBox
              args={[SHELL.width, SHELL.height, SHELL.depth]}
              radius={0.03}
              position={[0, 0, -SHELL.depth / 2 - 0.002]}
              castShadow
            >
              <meshStandardMaterial color={BEIGE} roughness={0.75} />
            </RoundedBox>
            {/* Back of the tube */}
            <RoundedBox
              args={[SHELL.width * 0.7, SHELL.height * 0.72, 0.24]}
              radius={0.05}
              position={[0, 0, -SHELL.depth - 0.1]}
              castShadow
            >
              <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
            </RoundedBox>
            {/* Dark glass behind the HTML screen */}
            <mesh position={[0, 0, -0.001]}>
              <planeGeometry args={[SCREEN.width, SCREEN.height]} />
              <meshStandardMaterial color="#0b0b0f" roughness={0.2} userData={{ keepEmissive: true }} />
            </mesh>
            <CrtBezel width={SCREEN.width} height={SCREEN.height} frame={FRAME} depth={0.04} />
          </group>

          {/* Real HTML rendered on the screen */}
          <SurfaceHtml width={SCREEN.width} px={SCREEN_PX} interactive={focused} position={SCREEN_LOCAL}>
            <LaptopScreen interactive={focused} />
          </SurfaceHtml>
        </group>
      </Clickable>
    </group>
  )
}

const KEYS = { cols: 13, rows: 4, pitch: 0.082, size: 0.068 }

function Keyboard() {
  const keys = useMemo(() => {
    const list: { x: number; z: number; modifier: boolean }[] = []
    for (let row = 0; row < KEYS.rows; row++) {
      for (let col = 0; col < KEYS.cols; col++) {
        list.push({
          x: (col - (KEYS.cols - 1) / 2) * KEYS.pitch,
          z: (row - (KEYS.rows - 1) / 2) * KEYS.pitch,
          modifier: col === 0 || col === KEYS.cols - 1,
        })
      }
    }
    return list
  }, [])
  return (
    <group position={[0, 0, 0.2]}>
      <RoundedBox args={[1.16, 0.045, 0.42]} radius={0.015} position={[0, 0.0225, 0]} castShadow>
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
      </RoundedBox>
      <Instances limit={keys.length} frustumCulled={false}>
        <boxGeometry args={[KEYS.size, 0.025, KEYS.size]} />
        <meshStandardMaterial roughness={0.8} />
        {keys.map((k, i) => (
          <Instance key={i} position={[k.x, 0.055, k.z]} color={k.modifier ? BEZEL_DARK : '#f1ead6'} />
        ))}
      </Instances>
    </group>
  )
}
