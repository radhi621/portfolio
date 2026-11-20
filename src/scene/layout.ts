import { Euler, Vector3 } from 'three'

// Shared positions so the scene and the camera rig agree on where things are.
// Units are roughly metres. The room's back wall is at z = -5, left wall at x = -5.

export const ROOM_SIZE = 10

export const ROBOT_POSITION = new Vector3(0, 0, 0.4)

export const DESK_POSITION = new Vector3(2.4, 0, -3.6)
export const DESK_HEIGHT = 0.95

// Laptop sits on the desk.
export const LAPTOP_POSITION = new Vector3(DESK_POSITION.x, DESK_HEIGHT, DESK_POSITION.z + 0.05)
export const LAPTOP_BASE = { width: 1.3, depth: 0.85, thickness: 0.04 }
export const LAPTOP_LID = { width: 1.3, height: 0.84, thickness: 0.035 }
/** How far the lid leans back, in radians. */
export const LAPTOP_TILT = 0.22

// The visible display area inside the lid (16:10).
export const SCREEN = { width: 1.2, height: 0.75 }
/** Pixel size of the HTML rendered on the screen. */
export const SCREEN_PX = { width: 1280, height: 800 }

/** Lid rotation (leans back around the hinge). */
export const LID_ROTATION = new Euler(-LAPTOP_TILT, 0, 0)
/** Hinge position relative to the laptop origin (back edge of the base). */
export const HINGE_OFFSET = new Vector3(0, LAPTOP_BASE.thickness, -LAPTOP_BASE.depth / 2)
/** Screen centre relative to the hinge, before rotation. */
export const SCREEN_LOCAL = new Vector3(0, LAPTOP_LID.height / 2, LAPTOP_LID.thickness / 2 + 0.002)

/** Desk lamp: base position on the desk, and where its bulb light sits. */
export const LAMP_POSITION = new Vector3(DESK_POSITION.x - 1.0, DESK_HEIGHT, DESK_POSITION.z - 0.25)
export const LAMP_BULB = LAMP_POSITION.clone().add(new Vector3(0.15, 0.5, 0.05))

/** Light switch on the back wall, right of the desk, at hand height. */
export const LIGHT_SWITCH_POSITION = new Vector3(4.3, 1.35, -ROOM_SIZE / 2)

// --- Decor -------------------------------------------------------------------

export const WALL_HEIGHT = 5
/** Height of the wood panelling on the lower walls. */
export const WAINSCOT_HEIGHT = 1.1

/** Window on the left wall (facing +x). Width runs along z. */
export const WINDOW = { center: new Vector3(-ROOM_SIZE / 2, 2.6, 1.2), width: 2.0, height: 1.5 }
/** Door on the left wall, near the front. Position is the bottom centre. */
export const DOOR = { position: new Vector3(-ROOM_SIZE / 2, 0, 3.65), width: 1.05, height: 2.2 }
export const PLANT_POSITION = new Vector3(-4.35, 0, -0.55)

/** Wall clock on the back wall, right of the achievements frame. */
export const CLOCK_POSITION = new Vector3(3.6, 3.45, -ROOM_SIZE / 2)

/** Pendant light hanging from the (invisible) ceiling. `bulb` is where the light sits. */
export const PENDANT_BULB = new Vector3(-1.3, 3.55, 1.7)

// Reading corner, front-right
export const READING_RUG = { center: new Vector3(3.3, 0, 2.6), width: 2.8, depth: 2.3 }
export const BEANBAG_POSITION = new Vector3(3.2, 0, 2.5)
export const CAT_POSITION = BEANBAG_POSITION.clone().add(new Vector3(0, 0.8, 0))
export const SIDE_TABLE_POSITION = new Vector3(2.0, 0, 3.35)
export const FLOOR_LAMP_POSITION = new Vector3(4.45, 0, 1.45)
export const FLOOR_LAMP_BULB = FLOOR_LAMP_POSITION.clone().add(new Vector3(0, 1.55, 0))
export const GUITAR_POSITION = new Vector3(4.45, 0, 3.4)

// --- Wall pieces -------------------------------------------------------------

const BACK_WALL_Z = -ROOM_SIZE / 2
const LEFT_WALL_X = -ROOM_SIZE / 2

/** A flat, focusable surface: centre of its front face, facing direction and size. */
export interface Surface {
  center: Vector3
  normal: Vector3
  width: number
  height: number
}

export const BOOKSHELF = { width: 1.8, height: 3, depth: 0.5 }
/** Bookshelf origin (bottom centre), standing against the left wall, facing +x. */
// Stands 8 cm off the wall so it clears the panelling and chair rail behind it.
export const BOOKSHELF_POSITION = new Vector3(LEFT_WALL_X + BOOKSHELF.depth / 2 + 0.08, 0, -2.2)
export const BOOKSHELF_FRONT: Surface = {
  center: new Vector3(BOOKSHELF_POSITION.x + BOOKSHELF.depth / 2, BOOKSHELF.height / 2, BOOKSHELF_POSITION.z),
  normal: new Vector3(1, 0, 0),
  width: BOOKSHELF.width,
  height: BOOKSHELF.height,
}

/** Cork board on the back wall. `px` is the HTML resolution (same aspect ratio). */
export const PROJECTS_BOARD: Surface & { px: { width: number; height: number } } = {
  center: new Vector3(-1.5, 2.6, BACK_WALL_Z + 0.06),
  normal: new Vector3(0, 0, 1),
  width: 2.6,
  height: 1.65,
  px: { width: 1560, height: 990 },
}

/** Framed achievements certificate above the desk. */
export const ACHIEVEMENTS_FRAME: Surface & { px: { width: number; height: number } } = {
  center: new Vector3(1.55, 2.85, BACK_WALL_Z + 0.06),
  normal: new Vector3(0, 0, 1),
  width: 1.3,
  height: 0.95,
  px: { width: 1040, height: 760 },
}

/** The door's front face, for the camera to frame. */
export const DOOR_FRONT: Surface = {
  center: new Vector3(DOOR.position.x + 0.05, DOOR.height / 2, DOOR.position.z),
  normal: new Vector3(1, 0, 0),
  width: DOOR.width,
  height: DOOR.height,
}

/** World-space centre and facing direction of the laptop display. */
export function getLaptopScreen() {
  const center = SCREEN_LOCAL.clone().applyEuler(LID_ROTATION).add(HINGE_OFFSET).add(LAPTOP_POSITION)
  const normal = new Vector3(0, 0, 1).applyEuler(LID_ROTATION)
  return { center, normal }
}
