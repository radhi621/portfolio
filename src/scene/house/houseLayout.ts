import { Vector3 } from 'three'

// Shared positions for the retro-computer house, so the house, the camera rig
// and the HUD agree on where things are. Units are roughly metres. The house
// faces +z; its ground floor sits on the ground at y = 0 (the Exterior group
// lowers everything onto the ground plane).

export const BEIGE = '#e6dcc3'
export const BEIGE_DARK = '#cfc3a6'

/** Ground floor: the beige computer case. */
export const CASE = { width: 6, height: 2.8, depth: 5 }
export const CASE_FRONT_Z = CASE.depth / 2

/** Upper floor: the CRT monitor sitting on a short neck on top of the case. */
export const NECK = { width: 2.2, height: 0.35, depth: 1.3 }
export const MONITOR = {
  width: 5.2,
  height: 3.6,
  depth: 1.8,
  /** Bottom of the monitor shell. */
  y: CASE.height + NECK.height,
  /** Centre of the shell along z (set back, leaving a ledge on the case top). */
  z: 0.4,
}
export const MONITOR_FRONT_Z = MONITOR.z + MONITOR.depth / 2
export const SCREEN = { width: 4.1, height: 2.7 }
export const SCREEN_CENTER = new Vector3(0, MONITOR.y + MONITOR.height / 2 + 0.1, MONITOR_FRONT_Z + 0.04)

/** The front door: a giant floppy disk that slides sideways into a drive-bay pocket. */
export const DOORWAY = { x: -1.3, width: 1.15, height: 2.05, bottom: 0.32 }
/** How far the disk slides to the right when it opens (ends up hidden in the pocket). */
export const DOOR_SLIDE = 1.45
export const DOORWAY_CENTER = new Vector3(DOORWAY.x, DOORWAY.bottom + DOORWAY.height / 2, CASE_FRONT_Z)

/** The keyboard porch in front of the house. Its key tops are level with the doorway. */
export const PORCH = { width: 5.4, depth: 2.0, x: -0.4 }

/** Dot-matrix printer in front of the house, turned towards the camera (prints the CV). */
// Off to the right, so its printed page never hides the floppy door.
export const PRINTER = { position: new Vector3(5.0, 0, 6.2), rotationY: 0.5 }

/** Giant mouse beside the house (shortcut to the Quick View). */
export const MOUSE_POSITION = new Vector3(4.3, 0, 3.4)

// --- Camera shots outside ------------------------------------------------------

/** Wide view of the whole house from the front-right. */
export const EXTERIOR_OVERVIEW = {
  position: new Vector3(9.5, 5.2, 14.5),
  target: new Vector3(0.4, 3.0, 0.6),
}

/** Close up on the door, where the camera flies while the disk slides open. */
export const ENTRY_SHOT = {
  position: new Vector3(DOORWAY.x + 0.25, 1.55, CASE_FRONT_Z + 2.6),
  target: new Vector3(DOORWAY.x, 1.3, CASE_FRONT_Z),
}
