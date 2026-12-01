import { BEIGE, BEZEL_DARK } from './retro'

interface CrtBezelProps {
  /** Size of the opening (the screen). */
  width: number
  height: number
  /** How wide the plastic around the opening is. */
  frame: number
  /** How far it stands out in front of z = 0. */
  depth: number
}

/** The beige plastic around a CRT screen, with a dark inner lip and a power light. */
export function CrtBezel({ width, height, frame, depth }: CrtBezelProps) {
  const lip = frame * 0.16
  return (
    <group>
      <FourBars width={width + lip * 2} height={height + lip * 2} frame={frame - lip} depth={depth} color={BEIGE} />
      <FourBars width={width} height={height} frame={lip} depth={depth * 0.7} color={BEZEL_DARK} />
      <mesh position={[width / 2 - frame * 0.4, -height / 2 - frame * 0.58, depth + 0.004]}>
        <circleGeometry args={[frame * 0.13, 16]} />
        <meshBasicMaterial color="#4ade80" toneMapped={false} />
      </mesh>
    </group>
  )
}

function FourBars({ width, height, frame, depth, color }: CrtBezelProps & { color: string }) {
  const full = width + frame * 2
  const bars: { position: [number, number, number]; size: [number, number, number] }[] = [
    { position: [0, height / 2 + frame / 2, depth / 2], size: [full, frame, depth] },
    { position: [0, -height / 2 - frame / 2, depth / 2], size: [full, frame, depth] },
    { position: [-width / 2 - frame / 2, 0, depth / 2], size: [frame, height, depth] },
    { position: [width / 2 + frame / 2, 0, depth / 2], size: [frame, height, depth] },
  ]
  return bars.map((bar, i) => (
    <mesh key={i} position={bar.position} castShadow receiveShadow>
      <boxGeometry args={bar.size} />
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  ))
}
