import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { GPU, GPU_SCREEN } from './caseLayout'
import { Fan } from './Fan'
import { createGpuStrip } from './lcd'
import { COLORS } from './palette'
import { rgbGlow } from './rgb'
import { Clickable } from '../Clickable'
import { SurfaceHtml } from '../SurfaceHtml'
import { PROJECTS_PX } from '../layout'
import { ProjectsContent } from '../../boards/ProjectsContent'
import { useStore } from '../../store'

// The graphics card, on a vertical mount so it faces the glass: a long shroud
// with two fans, a display panel between them showing the projects, a stats
// strip above it and an RGB edge. Its power cables run back into the tray.

const W = GPU.right - GPU.left
const H = GPU.top - GPU.bottom
const D = GPU.front - GPU.back
const CX = (GPU.left + GPU.right) / 2
const CY = (GPU.bottom + GPU.top) / 2
const CZ = (GPU.front + GPU.back) / 2

const EDGE = rgbGlow(0.45)
const FAN_X = [GPU.left + 4.8, GPU.right - 4.7]

export function Gpu({ live }: { live: boolean }) {
  const focused = useStore((s) => s.focus === 'projects')
  const focusOn = useStore((s) => s.focusOn)
  const strip = useMemo(() => createGpuStrip(), [])
  useEffect(() => () => strip.texture.dispose(), [strip])
  useFrame(() => strip.update(useStore.getState().visited))

  const card = (
    <group>
      {/* Shroud and backplate */}
      <RoundedBox args={[W, H, D]} radius={0.5} position={[CX, CY, CZ]} castShadow receiveShadow>
        <meshStandardMaterial color="#1b1e23" roughness={0.4} metalness={0.5} />
      </RoundedBox>
      {/* Brushed-metal accent bars framing the fans */}
      {[GPU.top - 0.6, GPU.bottom + 0.6].map((y) => (
        <mesh key={y} position={[CX, y, GPU.front + 0.01]}>
          <planeGeometry args={[W - 1.2, 0.25]} />
          <meshStandardMaterial color={COLORS.heatsinkLight} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* RGB edge along the top */}
      <mesh position={[CX, GPU.top + 0.02, CZ]} material={EDGE}>
        <boxGeometry args={[W - 2, 0.12, D - 1.2]} />
      </mesh>

      {FAN_X.map((x, i) => (
        <Fan key={x} size={8.6} depth={1.4} hue={0.45 + i * 0.1} speed={1.1} position={[x, CY, GPU.front - 0.5]} />
      ))}

      {/* Display bezel; the projects show on it (live) or a dim glow (seen through the glass outside) */}
      <mesh position={[GPU_SCREEN.x, GPU_SCREEN.y, GPU.front + 0.02]}>
        <planeGeometry args={[GPU_SCREEN.width + 0.5, GPU_SCREEN.height + 0.5]} />
        <meshStandardMaterial color="#07080a" roughness={0.2} />
      </mesh>
      <mesh position={[GPU_SCREEN.x, GPU_SCREEN.y, GPU.front + 0.03]}>
        <planeGeometry args={[GPU_SCREEN.width, GPU_SCREEN.height]} />
        <meshBasicMaterial color={live ? '#03100a' : '#0b3b22'} toneMapped={false} />
      </mesh>
      {/* Stats strip above the display */}
      <mesh position={[GPU_SCREEN.x, GPU_SCREEN.y + GPU_SCREEN.height / 2 + 0.85, GPU.front + 0.03]}>
        <planeGeometry args={[GPU_SCREEN.width, GPU_SCREEN.width / 10.67]} />
        <meshBasicMaterial map={strip.texture} toneMapped={false} />
      </mesh>
    </group>
  )

  return (
    <group>
      {live ? (
        <Clickable label="Projects — on the GPU" onSelect={() => focusOn('projects')} disabled={focused}>
          {card}
        </Clickable>
      ) : (
        card
      )}
      {live && (
        <SurfaceHtml
          width={GPU_SCREEN.width}
          px={PROJECTS_PX}
          interactive={focused}
          position={[GPU_SCREEN.x, GPU_SCREEN.y, GPU.front + 0.04]}
        >
          <ProjectsContent interactive={focused} />
        </SurfaceHtml>
      )}
      <PowerCables />
    </group>
  )
}

/** Two sleeved 8-pin cables arching from the card's top edge back towards the tray. */
function PowerCables() {
  return (
    <>
      {[0, 1].map((i) => (
        <mesh key={i} position={[GPU.right - 3 - i * 1.1, GPU.top, CZ - 2.6]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[2.6, 0.38, 8, 20, Math.PI]} />
          <meshStandardMaterial color={COLORS.cable} roughness={0.85} />
        </mesh>
      ))}
    </>
  )
}
