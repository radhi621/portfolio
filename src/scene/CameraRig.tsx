import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import {
  ACHIEVEMENTS_SURFACE,
  CAT_SURFACE,
  CASE_BOX,
  EXIT_FAN,
  MEMORY_SURFACE,
  PROJECTS_SURFACE,
  ROBOT_POSITION,
  SYSTEM_SURFACE,
  type Surface,
} from './layout'
import { BASE_Y, ENTRY_SHOT, EXTERIOR_OVERVIEW, TERMINAL } from './house/deskLayout'
import { CEILING_Y, RIGHT_WALL_X, WALL_MARGIN as BEDROOM_MARGIN, WALLS as BEDROOM_WALLS } from './bedroom/bedroomLayout'
import { useStore, type Focus, type Place } from '../store'
import { REDUCED_MOTION } from '../device'

const { ACTION } = CameraControlsImpl

// Moves the camera between the overview and each focus point, and between
// outside (the desk) and inside (the PC case, explored like a tiny drone). In
// an overview the visitor can orbit a little; when focused or flying, input
// is locked.

/** Inside: the whole case interior, seen through the open glass side from a little to the right. */
const OVERVIEW = {
  position: new Vector3(3, 6.4, 14.2),
  target: new Vector3(0, 4.7, 0),
}

/**
 * What each overview must fit across the view, in world units. On wide screens
 * the overview's own distance is enough; on narrow (portrait) screens the
 * camera backs up just far enough for this width, and no further, so phones
 * see things as big as possible.
 */
const FIT = { inside: { width: 10, height: 10.4 }, outside: { width: 13, height: 7 } }

/** Outside on portrait screens: a little more from the front, centred on the monitor and the tower. */
const EXTERIOR_PORTRAIT = {
  position: new Vector3(-2.5, 9.5, 19.5),
  target: new Vector3(3.9, 3.0, 0.6),
}

function overviewShot(place: Place, camera: PerspectiveCamera) {
  const portrait = camera.aspect < 1
  const base = place === 'inside' ? OVERVIEW : portrait ? EXTERIOR_PORTRAIT : EXTERIOR_OVERVIEW
  const fit = FIT[place]
  const direction = base.position.clone().sub(base.target).normalize()
  const distance = Math.max(base.position.distanceTo(base.target), fitDistance(camera, fit.width, fit.height))
  return { position: base.target.clone().addScaledVector(direction, distance), target: base.target, distance }
}

// Inside: orbit in front of the open glass side.
function overviewLimits(camera: PerspectiveCamera) {
  const { distance } = overviewShot('inside', camera)
  return {
    minAzimuthAngle: -0.9,
    maxAzimuthAngle: 0.9,
    minPolarAngle: 0.7,
    maxPolarAngle: 1.62,
    minDistance: distance * 0.45,
    maxDistance: distance * 1.3,
  }
}

// Outside: orbit around the front and the glass side of the setup.
function exteriorLimits(camera: PerspectiveCamera) {
  const { distance } = overviewShot('outside', camera)
  return {
    minAzimuthAngle: -1.15,
    maxAzimuthAngle: 0.65,
    minPolarAngle: 0.75,
    maxPolarAngle: 1.45,
    minDistance: distance * 0.5,
    maxDistance: distance * 1.3,
  }
}

/** Right after booting in: just inside the glass, then the camera pulls back to the overview. */
const CASE_ARRIVAL = {
  position: new Vector3(0.4, 5.2, 2.4),
  target: new Vector3(-0.4, 5, -2),
}

const NO_LIMITS = {
  minAzimuthAngle: -Infinity,
  maxAzimuthAngle: Infinity,
  minPolarAngle: 0,
  maxPolarAngle: Math.PI,
  minDistance: 0,
  maxDistance: Infinity,
}

const UP = new Vector3(0, 1, 0)

// Hard bounds for the camera, checked every frame as a backstop to the orbit
// limits: never below the floor, and never behind the walls: inside, the
// motherboard tray; outside, the bedroom's back, left and right walls and its ceiling. Every shot in
// getShot() is inside these.
const MIN_CAMERA_Y = 0.2
const TRAY_MARGIN = 0.3
const cameraEnd = new Vector3()

/** Distance at which a `width` x `height` area fills the view. */
function fitDistance(camera: PerspectiveCamera, width: number, height: number) {
  const tanHalfV = Math.tan(MathUtils.degToRad(camera.fov) / 2)
  return Math.max(height / 2 / tanHalfV, width / 2 / (tanHalfV * camera.aspect))
}

/**
 * Look straight at a flat surface so it fills the view (with a margin).
 * `shift` moves the view (in world units) to leave room for a side panel.
 * `bottomSpace` (0..1) keeps that fraction of the view free at the bottom,
 * e.g. for the tour panel, by backing up and aiming lower.
 */
function frameSurface(
  camera: PerspectiveCamera,
  s: Surface,
  viewW: number,
  viewH: number,
  shift = new Vector3(),
  bottomSpace = 0,
) {
  const totalH = viewH / (1 - bottomSpace)
  const target = s.center.clone().add(shift)
  target.y -= (totalH - viewH) / 2
  const position = target.clone().addScaledVector(s.normal, fitDistance(camera, viewW, totalH))
  return { position, target }
}

/** The terminal window on the monitor outside, in world space. */
const TERMINAL_SURFACE: Surface = {
  center: TERMINAL.center.clone().add(new Vector3(0, BASE_Y, 0)),
  normal: new Vector3(0, 0, 1),
  width: TERMINAL.width,
  height: TERMINAL.height,
}

function getShot(focus: Focus, camera: PerspectiveCamera, touring: boolean, place: Place, entering: boolean) {
  if (place === 'outside') {
    if (entering) return ENTRY_SHOT
    // On portrait screens, leave the bottom free for the on-screen keyboard.
    if (focus === 'monitor')
      return frameSurface(camera, TERMINAL_SURFACE, TERMINAL.width * 1.06, TERMINAL.height * 1.06, undefined, camera.aspect < 1 ? 0.45 : 0)
    return overviewShot('outside', camera)
  }

  const landscape = camera.aspect >= 1
  // During the tour the narration panel covers the bottom of the screen.
  const tourSpace = touring ? (landscape ? 0.3 : 0.38) : 0
  // On portrait screens the screens open a reading sheet over the bottom (see ReaderSheet).
  const sheetSpace = !landscape && !touring ? 0.6 : tourSpace

  switch (focus) {
    case 'robot': {
      // From the front-right and a little above, so the dialogue box doesn't cover Bolt.
      const target = ROBOT_POSITION.clone().add(new Vector3(0, 0.45, 0))
      const position = ROBOT_POSITION.clone().add(new Vector3(0.9, 1.3, 3.6))
      return { position, target }
    }
    case 'laptop':
      return frameSurface(camera, SYSTEM_SURFACE, SYSTEM_SURFACE.width * 1.12, SYSTEM_SURFACE.height * 1.12, undefined, sheetSpace)
    case 'memory': {
      const s = MEMORY_SURFACE
      // Landscape: leave space for the skills panel on the right (hidden during the tour).
      if (landscape && !touring) {
        const right = UP.clone().cross(s.normal)
        return frameSurface(camera, s, s.width * 1.6, s.height * 1.1, right.multiplyScalar(s.width * 0.32))
      }
      // Portrait: the skills panel covers the bottom third.
      return frameSurface(camera, s, s.width * 1.1, s.height * 1.3, undefined, touring ? tourSpace : 0.35)
    }
    case 'projects':
      return frameSurface(camera, PROJECTS_SURFACE, PROJECTS_SURFACE.width * 1.1, PROJECTS_SURFACE.height * 1.1, undefined, sheetSpace)
    case 'achievements':
      return frameSurface(
        camera,
        ACHIEVEMENTS_SURFACE,
        ACHIEVEMENTS_SURFACE.width * 1.15,
        ACHIEVEMENTS_SURFACE.height * 1.15,
        undefined,
        sheetSpace,
      )
    case 'cat':
      return frameSurface(camera, CAT_SURFACE, CAT_SURFACE.width * 1.1, CAT_SURFACE.height * 1.1, undefined, tourSpace)
    case 'exit': {
      // At an angle from the front-left, since the fan sits on the rear wall.
      const target = EXIT_FAN.clone()
      const position = EXIT_FAN.clone().add(new Vector3(2.8, 0.5, 3.4 + (touring ? 1.2 : 0)))
      return { position, target }
    }
    default:
      return overviewShot('inside', camera)
  }
}

export function CameraRig() {
  const controls = useRef<CameraControls>(null)
  const focus = useStore((s) => s.focus)
  const touring = useStore((s) => s.tourStep !== null)
  const place = useStore((s) => s.place)
  const entering = useStore((s) => s.entering)
  const lastPlace = useRef(place)
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)
  const move = useRef(0)

  useEffect(() => {
    const c = controls.current
    if (!c) return
    const id = ++move.current
    const { position, target } = getShot(focus, camera, touring, place, entering)

    // Limits clamp programmatic moves too, so lift them while flying around.
    // Input stays off for the whole flight: with the limits lifted, a drag
    // mid-flight could swing the camera under the ground or behind the walls.
    Object.assign(c, NO_LIMITS)
    c.enabled = false

    // Just walked in or out (hidden by the fade): jump to the doorway on the
    // new side first, then fly to the overview from there.
    if (lastPlace.current !== place) {
      lastPlace.current = place
      const from = place === 'inside' ? CASE_ARRIVAL : ENTRY_SHOT
      const p = from.position
      const t = from.target
      c.setLookAt(p.x, p.y, p.z, t.x, t.y, t.z, false)
    }

    c.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, true).then(() => {
      // Only restore limits if no newer move started in the meantime.
      if (id === move.current && focus === 'overview' && !entering) {
        Object.assign(c, place === 'outside' ? exteriorLimits(camera) : overviewLimits(camera))
        c.enabled = true
      }
    })
    // Re-run on resize so the screen shots keep fitting.
  }, [focus, touring, place, entering, camera, size.width, size.height])

  // Backstop: if the camera is ever headed outside the safe bounds, pull its
  // destination back in (the target stays put, so the view just adjusts).
  useFrame(() => {
    const c = controls.current
    if (!c) return
    const end = c.getPosition(cameraEnd, true)
    const inside = useStore.getState().place === 'inside'
    const minX = inside ? -Infinity : BEDROOM_WALLS.left + BEDROOM_MARGIN
    const minZ = inside ? CASE_BOX.minZ + TRAY_MARGIN : BEDROOM_WALLS.back + BEDROOM_MARGIN
    const maxX = inside ? Infinity : RIGHT_WALL_X - BEDROOM_MARGIN
    const x = Math.min(Math.max(end.x, minX), maxX)
    const maxY = inside ? Infinity : CEILING_Y - BEDROOM_MARGIN
    const y = Math.min(Math.max(end.y, MIN_CAMERA_Y), maxY)
    const z = Math.max(end.z, minZ)
    if (x !== end.x || y !== end.y || z !== end.z) c.setPosition(x, y, z, true)
  })

  return (
    <CameraControls
      ref={controls}
      makeDefault
      // Quick, short moves for visitors who asked for less motion.
      smoothTime={REDUCED_MOTION ? 0.12 : 0.6}
      // No panning, so visitors can't drag the scene off screen.
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.NONE, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  )
}
