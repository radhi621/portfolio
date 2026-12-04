import { useEffect, useMemo } from 'react'
import { Path, PlaneGeometry, Shape, ShapeGeometry } from 'three'
import { CEILING_Y, COLORS, CURTAIN_OFFSET, FLOOR_Y, M, OUTSIDE, POSTERS, RIGHT_WALL_X, WALLS, WINDOW } from './bedroomLayout'
import { makeHelloPoster, makePlanetPoster, makeWallpaper } from './textures'

// The bedroom's walls (back, left and right; the front is left open for the
// camera) and its ceiling: wallpaper, skirting boards and crown moulding, a
// flush ceiling light, the
// window above the desk (a real opening through the wall, with glass, looking
// out on the 3D street; curtains drawn open) and two posters right of the PC.

const noRaycast = () => null
const FRAME = 0.05 * M

export function Walls() {
  // The back wall's shape uses scene units as texture coordinates, so its wallpaper repeats per unit.
  const backWallpaper = useMemo(() => makeWallpaper(1, 1), [])
  const backWall = useMemo(() => makeWallWithWindow(), [])
  const leftWallpaper = useMemo(() => makeWallpaper(WALLS.extent, WALLS.height), [])
  const posters = useMemo(() => [makeHelloPoster(), makePlanetPoster()], [])
  const curtain = useMemo(() => makeCurtainGeometry(0.3 * M, WINDOW.height + 0.35 * M), [])
  useEffect(
    () => () => {
      for (const t of [backWallpaper, leftWallpaper, ...posters]) t.dispose()
      curtain.dispose()
      backWall.dispose()
    },
    [backWallpaper, leftWallpaper, posters, curtain, backWall],
  )

  const midY = FLOOR_Y + WALLS.height / 2
  const skirting = 0.08 * M
  const windowY = WINDOW.bottom + WINDOW.height / 2

  return (
    <group>
      {/* Back wall (behind the desk, with the window opening), left and right walls */}
      <mesh geometry={backWall} position-z={WALLS.back} receiveShadow raycast={noRaycast}>
        <meshStandardMaterial map={backWallpaper} roughness={0.95} />
      </mesh>
      <WindowReveal />
      <mesh
        position={[WALLS.left, midY, WALLS.back + WALLS.extent / 2]}
        rotation-y={Math.PI / 2}
        receiveShadow
        raycast={noRaycast}
      >
        <planeGeometry args={[WALLS.extent, WALLS.height]} />
        <meshStandardMaterial map={leftWallpaper} roughness={0.95} />
      </mesh>
      <mesh
        position={[RIGHT_WALL_X, midY, WALLS.back + WALLS.extent / 2]}
        rotation-y={-Math.PI / 2}
        receiveShadow
        raycast={noRaycast}
      >
        <planeGeometry args={[WALLS.extent, WALLS.height]} />
        <meshStandardMaterial map={leftWallpaper} roughness={0.95} />
      </mesh>
      {/* Skirting boards */}
      <mesh position={[RIGHT_WALL_X - 0.1, FLOOR_Y + skirting / 2, WALLS.back + WALLS.extent / 2]} raycast={noRaycast}>
        <boxGeometry args={[0.2, skirting, WALLS.extent]} />
        <meshStandardMaterial color={COLORS.skirting} />
      </mesh>
      <mesh position={[WALLS.left + WALLS.extent / 2, FLOOR_Y + skirting / 2, WALLS.back + 0.1]} raycast={noRaycast}>
        <boxGeometry args={[WALLS.extent, skirting, 0.2]} />
        <meshStandardMaterial color={COLORS.skirting} />
      </mesh>
      <mesh position={[WALLS.left + 0.1, FLOOR_Y + skirting / 2, WALLS.back + WALLS.extent / 2]} raycast={noRaycast}>
        <boxGeometry args={[0.2, skirting, WALLS.extent]} />
        <meshStandardMaterial color={COLORS.skirting} />
      </mesh>

      <Ceiling />

      {/* Window */}
      <group position={[WINDOW.x, windowY, WALLS.back + 0.02]}>
        {/* Clear glass, set into the middle of the wall's thickness */}
        <mesh position-z={-OUTSIDE.wallThickness / 2} raycast={noRaycast}>
          <planeGeometry args={[WINDOW.width, WINDOW.height]} />
          <meshStandardMaterial color="#e3f1fa" transparent opacity={0.12} roughness={0.05} depthWrite={false} />
        </mesh>
        {[
          { p: [0, WINDOW.height / 2 + FRAME / 2, 0.2], s: [WINDOW.width + FRAME * 2, FRAME, 0.4] },
          { p: [0, -WINDOW.height / 2 - FRAME / 2, 0.2], s: [WINDOW.width + FRAME * 2, FRAME, 0.4] },
          { p: [-WINDOW.width / 2 - FRAME / 2, 0, 0.2], s: [FRAME, WINDOW.height, 0.4] },
          { p: [WINDOW.width / 2 + FRAME / 2, 0, 0.2], s: [FRAME, WINDOW.height, 0.4] },
          // Glazing bars
          { p: [0, 0, 0.12], s: [0.22, WINDOW.height, 0.2] },
          { p: [0, WINDOW.height * 0.15, 0.12], s: [WINDOW.width, 0.22, 0.2] },
          // Sill
          { p: [0, -WINDOW.height / 2 - FRAME - 0.12, 0.55], s: [WINDOW.width + 1.6, 0.25, 1.1] },
        ].map(({ p, s }, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow receiveShadow raycast={noRaycast}>
            <boxGeometry args={s as [number, number, number]} />
            <meshStandardMaterial color={COLORS.windowFrame} roughness={0.5} />
          </mesh>
        ))}
        {/* Curtains, drawn open, on a rail */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            geometry={curtain}
            position={[side * (WINDOW.width / 2 + CURTAIN_OFFSET), 0.12 * M, 0.9]}
            castShadow
            raycast={noRaycast}
          >
            <meshStandardMaterial color={COLORS.curtain} roughness={0.9} side={2} />
          </mesh>
        ))}
        <mesh position={[0, WINDOW.height / 2 + 0.25 * M, 0.9]} rotation-z={Math.PI / 2} raycast={noRaycast}>
          <cylinderGeometry args={[0.1, 0.1, WINDOW.width + CURTAIN_OFFSET * 2 + 0.35 * M, 12]} />
          <meshStandardMaterial color="#6b4f3a" roughness={0.5} />
        </mesh>
      </group>

      {/* Posters */}
      {POSTERS.map((poster, i) => (
        <group key={i} position={[poster.x, poster.y, WALLS.back + 0.03]} rotation-z={poster.tilt}>
          <mesh castShadow raycast={noRaycast}>
            <planeGeometry args={[poster.width, poster.height]} />
            <meshStandardMaterial map={posters[i]} roughness={0.7} />
          </mesh>
          {[-1, 1].flatMap((sx) =>
            [-1, 1].map((sy) => (
              <mesh
                key={`${sx}${sy}`}
                position={[(sx * poster.width) / 2, (sy * poster.height) / 2, 0.01]}
                rotation-z={sx * sy * 0.7}
                raycast={noRaycast}
              >
                <planeGeometry args={[0.65, 0.26]} />
                <meshStandardMaterial color="#f2ecd8" transparent opacity={0.85} />
              </mesh>
            )),
          )}
        </group>
      ))}
    </group>
  )
}

/** Painted ceiling over the whole room, crown moulding along the three walls, and a flush round light. */
function Ceiling() {
  const top = CEILING_Y
  const width = RIGHT_WALL_X - WALLS.left
  const midX = (WALLS.left + RIGHT_WALL_X) / 2
  const midZ = WALLS.back + WALLS.extent / 2
  const crown = 0.06 * M
  return (
    <group>
      <mesh position={[midX, top, midZ]} rotation-x={Math.PI / 2} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[width, WALLS.extent]} />
        <meshStandardMaterial color={COLORS.ceiling} roughness={0.95} />
      </mesh>
      {[
        { p: [midX, top - crown / 2, WALLS.back + crown / 2], s: [width, crown, crown] },
        { p: [WALLS.left + crown / 2, top - crown / 2, midZ], s: [crown, crown, WALLS.extent] },
        { p: [RIGHT_WALL_X - crown / 2, top - crown / 2, midZ], s: [crown, crown, WALLS.extent] },
      ].map(({ p, s }, i) => (
        <mesh key={i} position={p as [number, number, number]} raycast={noRaycast}>
          <boxGeometry args={s as [number, number, number]} />
          <meshStandardMaterial color={COLORS.skirting} roughness={0.6} />
        </mesh>
      ))}
      {/* Flush light above the middle of the room (switched off: it's daytime) */}
      <group position={[midX - 6, top, WALLS.back + 1.6 * M]}>
        <mesh position-y={-0.15} raycast={noRaycast}>
          <cylinderGeometry args={[0.2 * M, 0.2 * M, 0.3, 40]} />
          <meshStandardMaterial color="#d9d4c8" roughness={0.5} />
        </mesh>
        <mesh position-y={-0.31} rotation-x={Math.PI / 2} raycast={noRaycast}>
          <circleGeometry args={[0.17 * M, 40]} />
          <meshStandardMaterial color="#fbf8f0" emissive="#fff3dc" emissiveIntensity={0.15} roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

/** The back wall as one flat shape with a hole where the window is. */
function makeWallWithWindow() {
  const left = WALLS.left
  const right = WALLS.left + WALLS.extent
  const bottom = FLOOR_Y
  const top = FLOOR_Y + WALLS.height
  const shape = new Shape()
  shape.moveTo(left, bottom)
  shape.lineTo(right, bottom)
  shape.lineTo(right, top)
  shape.lineTo(left, top)
  shape.closePath()
  const hole = new Path()
  const x0 = WINDOW.x - WINDOW.width / 2
  const x1 = WINDOW.x + WINDOW.width / 2
  const y0 = WINDOW.bottom
  const y1 = WINDOW.bottom + WINDOW.height
  hole.moveTo(x0, y0)
  hole.lineTo(x0, y1)
  hole.lineTo(x1, y1)
  hole.lineTo(x1, y0)
  hole.closePath()
  shape.holes.push(hole)
  return new ShapeGeometry(shape)
}

/** The plastered sides of the window opening, showing the wall's thickness. */
function WindowReveal() {
  const t = OUTSIDE.wallThickness
  const z = WALLS.back - t / 2
  const cy = WINDOW.bottom + WINDOW.height / 2
  const sides: { position: [number, number, number]; size: [number, number, number] }[] = [
    { position: [WINDOW.x, WINDOW.bottom + WINDOW.height, z], size: [WINDOW.width, 0.1, t] },
    { position: [WINDOW.x, WINDOW.bottom, z], size: [WINDOW.width, 0.1, t] },
    { position: [WINDOW.x - WINDOW.width / 2, cy, z], size: [0.1, WINDOW.height, t] },
    { position: [WINDOW.x + WINDOW.width / 2, cy, z], size: [0.1, WINDOW.height, t] },
  ]
  return (
    <group>
      {sides.map((side, i) => (
        <mesh key={i} position={side.position} receiveShadow raycast={noRaycast}>
          <boxGeometry args={side.size} />
          <meshStandardMaterial color="#efe7d4" roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

/** A plane with soft vertical folds. */
function makeCurtainGeometry(width: number, height: number) {
  const geo = new PlaneGeometry(width, height, 24, 1)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / width) * Math.PI * 6) * 0.25)
  geo.computeVertexNormals()
  return geo
}
