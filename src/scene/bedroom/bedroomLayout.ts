// The real room around the PC: a cozy bedroom in daytime. Everything is at
// real-world proportions: one metre is about 13.3 units. The room lines up with the PC: the desk
// stands against the back wall (-z) with the window above it, the left wall
// (-x) closes the corner, and the chair, rug and floor are in front.

/** Scene units per real-world metre. */
export const M = 6 / 0.45

/** The desk top, just below the PC: a 1.5 m × 0.75 m desk, 75 cm high. */
export const DESK = {
  y: -0.21,
  left: -8,
  right: -8 + 1.5 * M,
  back: -2.9,
  front: -2.9 + 0.75 * M,
  thickness: 0.03 * M,
}
export const FLOOR_Y = DESK.y - 0.75 * M

/** Walls: the back wall behind the desk, the left wall closing the corner. Ceiling height 2.6 m. */
export const WALLS = { back: DESK.back - 0.02, left: DESK.left - 0.75 * M, height: 2.6 * M, extent: 4.5 * M }
/** The right wall closes the room at the far end of the back wall. */
export const RIGHT_WALL_X = WALLS.left + WALLS.extent
/** Height of the ceiling. */
export const CEILING_Y = FLOOR_Y + WALLS.height

/** Window above the desk, left of the PC: 1 m wide, 1.1 m tall, its sill 20 cm above the desk. */
export const WINDOW = { x: -6, width: 1.0 * M, height: 1.1 * M, bottom: DESK.y + 0.2 * M }
/** How far the open curtains hang beyond each side of the window. */
export const CURTAIN_OFFSET = 0.13 * M

/** Posters on the back wall, above the monitor and the tower. */
export const POSTERS = [
  { x: 3.4, y: 9.4, width: 0.3 * M, height: 0.42 * M, tilt: 0.03 },
  { x: 10.4, y: 9.6, width: 0.32 * M, height: 0.32 * M, tilt: -0.04 },
]

/** Desk lamp at the back left of the desk, its head reaching over towards the PC. */
export const LAMP = { base: [-6.6, -1.5] as const }

/** Mug on the desk mat, left of the keyboard. */
export const MUG = { x: -2.4, z: 6.0, radius: 0.045 * M, height: 0.1 * M }

/** Office chair, pushed back from the desk and turned a little, off to the far left (out of the starting view). */
export const CHAIR = { x: -12.5, z: 12.5, rotationY: 0.9 }

/** Rug on the floor in front of the desk. */
export const RUG = { x: 0, z: 13, width: 2.0 * M, depth: 1.4 * M }

/**
 * The street outside the window, as distances in metres out from the back
 * wall: a lawn and hedge, a pavement, the road, the far pavement, front
 * gardens, then the houses across the street and a tree line far behind.
 */
export const OUTSIDE = {
  /** Outdoor ground, a little below the room's floor. */
  groundY: FLOOR_Y - 0.15 * M,
  wallThickness: 0.25 * M,
  hedge: 5.5,
  nearPavement: [6, 8] as const,
  road: [8, 15] as const,
  farPavement: [15, 17] as const,
  houseFront: 23,
  houseDepth: 9,
  treeLine: 55,
  /** Left and right ends of the street, in metres along x. */
  extent: [-90, 50] as const,
}

/** z of a point `metres` out from the outside face of the back wall. */
export const outZ = (metres: number) => WALLS.back - OUTSIDE.wallThickness - metres * M

/** The camera mustn't pass through the walls: keep this far inside them. */
export const WALL_MARGIN = 0.6

export const COLORS = {
  wallpaper: '#eadfbf',
  wallpaperStripe: '#e0d2ab',
  skirting: '#f4efe4',
  ceiling: '#f3efe6',
  floor: { base: '#b98b62', dark: '#8f6644' },
  desk: '#9a6b43',
  deskDark: '#7a5233',
  windowFrame: '#f4efe4',
  curtain: '#e2b84f',
  chair: '#34466b',
  chairFrame: '#2b2b30',
  lamp: '#c0392b',
  mug: '#2f6fa8',
  /** Behind the room's open sides (outside) and around the room inside the PC. */
  backdropOutside: '#d8ccb0',
  backdropInside: '#0b0d12',
  /** Daylight through the window, for the case fan inside the PC. */
  sky: { top: '#7fb8e8', bottom: '#d3e8f6' },
  fanLight: { color: '#fff1d6', intensity: 1.0 },
}
