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

/** World-space centre and facing direction of the laptop display. */
export function getLaptopScreen() {
  const center = SCREEN_LOCAL.clone().applyEuler(LID_ROTATION).add(HINGE_OFFSET).add(LAPTOP_POSITION)
  const normal = new Vector3(0, 0, 1).applyEuler(LID_ROTATION)
  return { center, normal }
}
