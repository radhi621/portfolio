import { Vector3 } from 'three'
import { DESK, M } from '../bedroom/bedroomLayout'
import { CASE_IN, WALL } from '../pc/caseLayout'

// The desk setup outside, at real-world size (the bedroom's scale: M units per
// metre). Positions are relative to the desk top (Exterior lowers everything
// onto it): x along the desk, y up, z towards the visitor.

/** Scene units per centimetre. */
export const CM = M / 100

/** Mid-tower case on the right of the desk, front facing the visitor, glass side facing the monitor. */
export const FEET = 1.6
export const TOWER = {
  /** Centre of its footprint. */
  x: 8.55,
  z: 0.55,
  /** Outer size in cm: depth (front to back), height (with feet), width. */
  depth: CASE_IN.front - CASE_IN.rear + WALL * 2,
  height: CASE_IN.top + WALL * 2 + FEET,
  width: CASE_IN.glass - CASE_IN.tray + WALL * 2,
}

/**
 * Case-local centimetres (see pc/caseLayout) → desk position. The case is
 * turned so its front (+x) faces the visitor (+z) and its glass (+z) faces
 * left (-x), towards the monitor.
 */
export function fromCase(x: number, y: number, z: number) {
  return new Vector3(TOWER.x - z * CM, (y + WALL + FEET) * CM, TOWER.z + x * CM)
}

/** 27" monitor (61.4 × 36.6 cm panel; 59.8 × 33.6 cm screen) on its stand. */
export const MONITOR = {
  x: 1.6,
  /** Front face of the panel. */
  z: -0.55,
  panel: { width: 61.4 * CM, height: 36.6 * CM, depth: 1.6 * CM },
  /** Gap between the desk and the bottom of the panel. */
  lift: 11 * CM,
  /** Thin 8 mm bezels; the bottom one is a little deeper. */
  chin: 2.2 * CM,
}
export const SCREEN = { width: 59.8 * CM, height: 33.6 * CM }
/** Screen pixels of the simulated desktop (a 1440p panel). */
export const SCREEN_PX = { width: 2560, height: 1440 }
export const SCREEN_CENTER = new Vector3(MONITOR.x, MONITOR.lift + MONITOR.chin + SCREEN.height / 2, MONITOR.z + 0.004)
/** The terminal window on the desktop, in screen pixels (top-left origin). */
export const TERMINAL_PX = { x: 180, y: 150, width: 1000, height: 620 }

/** 75% keyboard, desk mat and mouse in front of the monitor. */
export const KEYBOARD = { x: 1.4, z: 4.35, width: 32.5 * CM, depth: 13.5 * CM }
export const MAT = { x: 1.6, z: 4.6, width: 80 * CM, depth: 30 * CM }
export const MOUSE = { x: 4.7, z: 4.45 }
/** Compact printer on the left of the desk (prints the CV). */
export const PRINTER = { position: new Vector3(-5.5, 0, 3.4), rotationY: 0.25 }

/** USB-A port on the tower's top I/O panel (case-local cm) where the boot stick is plugged in. */
export const USB_PORT = { x: 18.6, z: 2.4 }

// --- Camera shots outside ------------------------------------------------------

/** Desk top in world space (the Exterior group is lowered by this). */
export const BASE_Y = DESK.y + 0.01

/** The whole setup from the front left, so the tower's glass side shows. */
export const EXTERIOR_OVERVIEW = {
  position: new Vector3(-6.5, 8.6, 18.5),
  target: new Vector3(2.6, 2.7, 0.8),
}

/** Right at the glass, looking in: the camera flies here while booting from the USB stick. */
const GLASS = fromCase(-2, CASE_IN.top * 0.55, CASE_IN.glass)
export const ENTRY_SHOT = {
  position: new Vector3(GLASS.x - 2.6, GLASS.y + BASE_Y + 0.4, GLASS.z + 1.6),
  target: new Vector3(GLASS.x + 1, GLASS.y + BASE_Y, GLASS.z),
}

/** Centre and size of the terminal window on the screen (world units, desk-relative). */
export const TERMINAL = {
  center: new Vector3(
    SCREEN_CENTER.x + ((TERMINAL_PX.x + TERMINAL_PX.width / 2) / SCREEN_PX.width - 0.5) * SCREEN.width,
    SCREEN_CENTER.y + (0.5 - (TERMINAL_PX.y + TERMINAL_PX.height / 2) / SCREEN_PX.height) * SCREEN.height,
    SCREEN_CENTER.z + 0.002,
  ),
  width: (TERMINAL_PX.width / SCREEN_PX.width) * SCREEN.width,
  height: (TERMINAL_PX.height / SCREEN_PX.height) * SCREEN.height,
}
