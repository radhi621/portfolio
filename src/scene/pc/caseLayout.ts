// Real-world layout of the PC's insides, in centimetres, for a typical
// mid-tower (46 cm deep, 48 cm tall, 23 cm wide inside).
//
// The same model is drawn twice: shrunk to its real size behind the tower's
// glass panel outside, and scaled up as the place you explore inside. In
// case-local coordinates:
//   x: rear of the case (-23) to the front (+23)
//   y: floor (0) to the top (48)
//   z: motherboard tray (-11.5) to the glass side panel (+11.5)
// Looking in through the glass, the rear is on the left and the front on the right.

export const CASE_IN = { rear: -23, front: 23, top: 48, tray: -11.5, glass: 11.5 }
/** Sheet steel thickness of the walls. */
export const WALL = 0.6

/** PSU shroud: a closed box along the floor hiding the power supply and cables. */
export const SHROUD = { top: 11, frontLip: 10.8 }

/** ATX motherboard (30.5 × 24.4 cm), standing on the tray. */
export const BOARD = { left: -21.5, right: 2.9, bottom: 11.6, top: 42.1, z: -10.9 }

/** CPU socket centre and the liquid cooler's pump on it. */
export const PUMP = { x: -11, y: 31, radius: 3.6, depth: 4.4 }

/** Four DIMM slots right of the CPU: x of each, slot centre height, stick size. */
export const RAM = {
  x: [-3.4, -2.3, -1.2, -0.1],
  y: 32,
  length: 13.3,
  height: 3.4,
  thickness: 0.7,
}

/** Where a RAM stick is held once pulled out: in front of the slots, facing the glass. */
export const PULLED_STICK = { x: -1.75, y: 31.5, z: 4 }

/** 360 mm radiator under the roof with three 120 mm fans hanging below it. */
export const RADIATOR = { left: -19.5, right: 19.5, bottom: 44.9, top: 47.4, z: -4.5, width: 12 }
export const TOP_FANS = [-13, 0, 13]
/** Front intake fans (on the front wall) and the rear exhaust fan. */
export const FRONT_FANS = [17.6, 29.8, 42]
export const REAR_FAN = { y: 33, z: -1 }
export const FAN_SIZE = 12
export const FAN_DEPTH = 2.5

/** Graphics card on a vertical mount, facing the glass. */
export const GPU = { left: -20.5, right: 10, bottom: 12.5, top: 25.5, back: 1.5, front: 7.2 }
/** The card's display panel, showing the projects (same aspect as the projects HTML). */
export const GPU_SCREEN = { x: -5.25, y: 19, width: 11.6, height: 7.36 }

/** Small displays screwed to the back plate, right of the motherboard. */
export const SYSTEM_SCREEN = { x: 11.6, y: 35.2, width: 15.2, height: 9.5 }
export const SENSOR_SCREEN = { x: 15, y: 22.6, width: 8.6, height: 6.29 }
export const SCREEN_Z = CASE_IN.tray + 0.9

/** The cat sleeps on top of the warm graphics card, lying along it, clear of its power cables. */
export const CAT = { x: -6, y: GPU.top, z: 5.1, rotation: Math.PI / 2, scale: 11 }
/** Guitar-pick sticker (hobbies) on the card's front, in the corner above its left fan. */
export const PICK = { x: -18.7, y: 23.6, z: GPU.front + 0.03, scale: 0.7 }

/** Things on and around the PSU shroud. */
export const BOLT_DOCK = { x: 16.2, z: 5.2 }
export const RGB_HUB = { x: 17.4, y: 5.5 }
export const NAME_PLATE = { x: -11, y: 5.5 }

// --- Inside scale ----------------------------------------------------------------

/** Inside, the case is scaled up so 1 scene unit = 5 cm (the camera is a tiny drone). */
export const INSIDE_SCALE = 0.2

/** Case-local centimetres → world position inside. */
export const inside = (x: number, y: number, z: number): [number, number, number] => [
  x * INSIDE_SCALE,
  y * INSIDE_SCALE,
  z * INSIDE_SCALE,
]
