import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import {
  ACHIEVEMENTS_FRAME,
  BEANBAG_POSITION,
  BOOKSHELF_FRONT,
  DOOR,
  DOOR_FRONT,
  getLaptopScreen,
  PROJECTS_BOARD,
  ROBOT_POSITION,
  ROOM_SIZE,
  SCREEN,
  type Surface,
} from './layout'
import { ENTRY_SHOT, EXTERIOR_OVERVIEW } from './house/houseLayout'
import { WALL_MARGIN as BEDROOM_MARGIN, WALLS as BEDROOM_WALLS } from './bedroom/bedroomLayout'
import { useStore, type Focus, type Place } from '../store'
import { REDUCED_MOTION } from '../device'

const { ACTION } = CameraControlsImpl

// Moves the camera between the overview and each focus point, and between
// outside (the house) and inside (the room). In an overview the visitor can
// orbit a little; when focused or flying, input is locked.

const OVERVIEW = {
  position: new Vector3(8.5, 6.2, 9.5),
  // Aimed a little forward so the reading corner at the front fits too.
  target: new Vector3(0.2, 0.9, -0.2),
}

/** Narrow (portrait) screens need the camera further back to see the whole room. */
function overviewZoom(aspect: number) {
  return Math.max(1, Math.pow(1.3 / aspect, 0.85))
}

// Keep the camera in front of the room (the open corner).
function overviewLimits(aspect: number) {
  const distance = OVERVIEW.position.distanceTo(OVERVIEW.target) * overviewZoom(aspect)
  return {
    minAzimuthAngle: 0.1,
    maxAzimuthAngle: 1.45,
    minPolarAngle: 0.55,
    maxPolarAngle: 1.4,
    minDistance: distance * 0.5,
    maxDistance: distance * 1.25,
  }
}

// Outside: orbit around the front and right side of the house.
function exteriorLimits(aspect: number) {
  const distance = EXTERIOR_OVERVIEW.position.distanceTo(EXTERIOR_OVERVIEW.target) * overviewZoom(aspect)
  return {
    minAzimuthAngle: -0.75,
    maxAzimuthAngle: 1.2,
    minPolarAngle: 0.75,
    maxPolarAngle: 1.45,
    minDistance: distance * 0.55,
    maxDistance: distance * 1.3,
  }
}

/** Where the camera appears in the room right after coming in: just inside the room's door. */
const ROOM_ARRIVAL = {
  position: new Vector3(DOOR.position.x + 1.3, 1.7, DOOR.position.z + 0.2),
  target: new Vector3(0.5, 1.2, -0.5),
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
// limits: never below the ground and never behind the walls: inside, the
// room's back wall (z = -5) and left wall (x = -5); outside, the bedroom's.
// Every shot in getShot() is inside these.
const MIN_CAMERA_Y = 0.2
const WALL_MARGIN = 0.3
const MIN_CAMERA_X = -ROOM_SIZE / 2 + WALL_MARGIN
const MIN_CAMERA_Z = -ROOM_SIZE / 2 + WALL_MARGIN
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

function getShot(focus: Focus, camera: PerspectiveCamera, touring: boolean, place: Place, entering: boolean) {
  if (place === 'outside') {
    if (entering) return ENTRY_SHOT
    const offset = EXTERIOR_OVERVIEW.position
      .clone()
      .sub(EXTERIOR_OVERVIEW.target)
      .multiplyScalar(overviewZoom(camera.aspect))
    return { position: EXTERIOR_OVERVIEW.target.clone().add(offset), target: EXTERIOR_OVERVIEW.target }
  }

  const landscape = camera.aspect >= 1
  // During the tour the narration panel covers the bottom of the screen.
  const tourSpace = touring ? (landscape ? 0.3 : 0.38) : 0

  switch (focus) {
    case 'robot': {
      // Slightly to the side and low, so the dialogue box doesn't cover the robot.
      const target = ROBOT_POSITION.clone().add(new Vector3(0, 0.6, 0))
      const position = ROBOT_POSITION.clone().add(new Vector3(1.6, 1.8, 4.9))
      return { position, target }
    }
    case 'laptop': {
      const { center, normal } = getLaptopScreen()
      const screen = { center, normal, width: SCREEN.width, height: SCREEN.height }
      return frameSurface(camera, screen, SCREEN.width * 1.12, SCREEN.height * 1.12, undefined, tourSpace)
    }
    case 'bookshelf': {
      const s = BOOKSHELF_FRONT
      // Landscape: leave space for the skills panel on the right (hidden during the tour).
      if (landscape && !touring) {
        const right = s.normal.clone().negate().cross(UP)
        return frameSurface(camera, s, s.width * 2.3, s.height * 1.1, right.multiplyScalar(s.width * 0.6))
      }
      if (landscape) return frameSurface(camera, s, s.width * 1.15, s.height * 1.1, undefined, tourSpace)
      // Portrait: shelf in the top ~70% of the view. Don't back up further than
      // this or the desk chair ends up between the camera and the shelf.
      return frameSurface(camera, s, s.width * 1.15, s.height * 1.45, new Vector3(0, -s.height * 0.19, 0))
    }
    case 'projects':
      return frameSurface(
        camera,
        PROJECTS_BOARD,
        PROJECTS_BOARD.width * 1.1,
        PROJECTS_BOARD.height * 1.1,
        undefined,
        tourSpace,
      )
    case 'achievements':
      return frameSurface(
        camera,
        ACHIEVEMENTS_FRAME,
        ACHIEVEMENTS_FRAME.width * 1.15,
        ACHIEVEMENTS_FRAME.height * 1.15,
        undefined,
        tourSpace,
      )
    case 'door':
      return frameSurface(camera, DOOR_FRONT, DOOR_FRONT.width * 1.8, DOOR_FRONT.height * 1.15, undefined, tourSpace)
    case 'corner': {
      // Looking down at the beanbag, cat and guitar from the open front-right side.
      const target = BEANBAG_POSITION.clone().add(new Vector3(0.3, touring ? 0.1 : 0.6, 0.3))
      const offset = new Vector3(2.4, 2.4, 3.4).multiplyScalar(Math.max(1, 1.25 / camera.aspect))
      return { position: target.clone().add(offset), target }
    }
    default: {
      const offset = OVERVIEW.position.clone().sub(OVERVIEW.target).multiplyScalar(overviewZoom(camera.aspect))
      return { position: OVERVIEW.target.clone().add(offset), target: OVERVIEW.target }
    }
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
      const from = place === 'inside' ? ROOM_ARRIVAL : ENTRY_SHOT
      const p = from.position
      const t = from.target
      c.setLookAt(p.x, p.y, p.z, t.x, t.y, t.z, false)
    }

    c.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, true).then(() => {
      // Only restore limits if no newer move started in the meantime.
      if (id === move.current && focus === 'overview' && !entering) {
        Object.assign(c, place === 'outside' ? exteriorLimits(camera.aspect) : overviewLimits(camera.aspect))
        c.enabled = true
      }
    })
    // Re-run on resize so the laptop shot keeps fitting the screen.
  }, [focus, touring, place, entering, camera, size.width, size.height])

  // Backstop: if the camera is ever headed outside the safe bounds, pull its
  // destination back in (the target stays put, so the view just adjusts).
  useFrame(() => {
    const c = controls.current
    if (!c) return
    const end = c.getPosition(cameraEnd, true)
    const inside = useStore.getState().place === 'inside'
    const minX = inside ? MIN_CAMERA_X : BEDROOM_WALLS.left + BEDROOM_MARGIN
    const minZ = inside ? MIN_CAMERA_Z : BEDROOM_WALLS.back + BEDROOM_MARGIN
    const x = Math.max(end.x, minX)
    const y = Math.max(end.y, MIN_CAMERA_Y)
    const z = Math.max(end.z, minZ)
    if (x !== end.x || y !== end.y || z !== end.z) c.setPosition(x, y, z, true)
  })

  return (
    <CameraControls
      ref={controls}
      makeDefault
      // Quick, short moves for visitors who asked for less motion.
      smoothTime={REDUCED_MOTION ? 0.12 : 0.6}
      // No panning, so visitors can't drag the room off screen.
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.NONE, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  )
}
