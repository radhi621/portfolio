import { Vector3 } from 'three'
import {
  BOLT_DOCK,
  CASE_IN,
  CAT,
  GPU,
  GPU_SCREEN,
  INSIDE_SCALE,
  CONTROLLER,
  PULLED_STICK,
  REAR_FAN,
  SCREEN_Z,
  SENSOR_SCREEN,
  SHROUD,
  SYSTEM_SCREEN,
  WALL,
  inside,
} from './pc/caseLayout'

// World-space positions inside the PC (the case-local centimetres of
// pc/caseLayout, scaled by INSIDE_SCALE: 1 unit = 5 cm), so the scene and
// the camera rig agree on where things are.

/** The case interior as a world-space box: x rear → front, y floor → roof, z tray → glass. */
export const CASE_BOX = {
  minX: CASE_IN.rear * INSIDE_SCALE,
  maxX: CASE_IN.front * INSIDE_SCALE,
  maxY: CASE_IN.top * INSIDE_SCALE,
  minZ: CASE_IN.tray * INSIDE_SCALE,
  maxZ: CASE_IN.glass * INSIDE_SCALE,
}
export const CASE_CENTER = new Vector3(0, CASE_BOX.maxY / 2, 0)

/** Bolt hovers on his dock on top of the PSU shroud, about 7 cm tall. */
export const ROBOT_POSITION = new Vector3(...inside(BOLT_DOCK.x, SHROUD.top, BOLT_DOCK.z))
export const ROBOT_SCALE = 0.72

/** HTML resolutions of the screens inside (same aspect ratios as the screens). */
export const PROJECTS_PX = { width: 1560, height: 990 }
export const SYSTEM_PX = { width: 1280, height: 800 }
export const ACHIEVEMENTS_PX = { width: 1040, height: 760 }

/** A flat, focusable surface: centre of its front face, facing direction and size (world units). */
export interface Surface {
  center: Vector3
  normal: Vector3
  width: number
  height: number
}

const TOWARDS_GLASS = new Vector3(0, 0, 1)

/** A surface facing the glass, from case-local centimetres. */
function facingGlass(x: number, y: number, z: number, width: number, height: number): Surface {
  return {
    center: new Vector3(...inside(x, y, z)),
    normal: TOWARDS_GLASS,
    width: width * INSIDE_SCALE,
    height: height * INSIDE_SCALE,
  }
}

export const PROJECTS_SURFACE = facingGlass(GPU_SCREEN.x, GPU_SCREEN.y, GPU.front, GPU_SCREEN.width, GPU_SCREEN.height)
export const SYSTEM_SURFACE = facingGlass(SYSTEM_SCREEN.x, SYSTEM_SCREEN.y, SCREEN_Z + 1.1, SYSTEM_SCREEN.width, SYSTEM_SCREEN.height)
export const ACHIEVEMENTS_SURFACE = facingGlass(
  SENSOR_SCREEN.x,
  SENSOR_SCREEN.y,
  SCREEN_Z + 1.1,
  SENSOR_SCREEN.width,
  SENSOR_SCREEN.height,
)
/** The RAM, framed around where a pulled-out stick is held. */
export const MEMORY_SURFACE = facingGlass(PULLED_STICK.x, PULLED_STICK.y - 0.5, PULLED_STICK.z, 17, 10)
/** The cat on top of the graphics card, and the game controller standing beside her. */
export const CAT_SURFACE = facingGlass((CAT.x + CONTROLLER.x) / 2, CAT.y + 1, CASE_IN.glass - 2, 22, 13)
/** The rear exhaust fan (the way out). */
export const EXIT_FAN = new Vector3(...inside(CASE_IN.rear + WALL + 1.3, REAR_FAN.y, REAR_FAN.z))
