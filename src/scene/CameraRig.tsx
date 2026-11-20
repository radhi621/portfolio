import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import {
  ACHIEVEMENTS_FRAME,
  BOOKSHELF_FRONT,
  getLaptopScreen,
  PROJECTS_BOARD,
  ROBOT_POSITION,
  SCREEN,
  type Surface,
} from './layout'
import { useStore, type Focus } from '../store'

const { ACTION } = CameraControlsImpl

// Moves the camera between the overview and each focus point.
// In overview the visitor can orbit a little; when focused, input is locked.

const OVERVIEW = {
  position: new Vector3(8.5, 6.2, 9.5),
  target: new Vector3(0, 1.1, -0.8),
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

const NO_LIMITS = {
  minAzimuthAngle: -Infinity,
  maxAzimuthAngle: Infinity,
  minPolarAngle: 0,
  maxPolarAngle: Math.PI,
  minDistance: 0,
  maxDistance: Infinity,
}

const UP = new Vector3(0, 1, 0)

/** Distance at which a `width` x `height` area fills the view. */
function fitDistance(camera: PerspectiveCamera, width: number, height: number) {
  const tanHalfV = Math.tan(MathUtils.degToRad(camera.fov) / 2)
  return Math.max(height / 2 / tanHalfV, width / 2 / (tanHalfV * camera.aspect))
}

/**
 * Look straight at a flat surface so it fills the view (with a margin).
 * `shift` moves the view (in world units) to leave room for a side panel.
 */
function frameSurface(camera: PerspectiveCamera, s: Surface, viewW: number, viewH: number, shift = new Vector3()) {
  const target = s.center.clone().add(shift)
  const position = target.clone().addScaledVector(s.normal, fitDistance(camera, viewW, viewH))
  return { position, target }
}

function getShot(focus: Focus, camera: PerspectiveCamera) {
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
      return frameSurface(camera, screen, SCREEN.width * 1.12, SCREEN.height * 1.12)
    }
    case 'bookshelf': {
      // Leave space for the skills panel: on the right in landscape, below in portrait.
      const s = BOOKSHELF_FRONT
      if (camera.aspect >= 1) {
        const right = s.normal.clone().negate().cross(UP)
        return frameSurface(camera, s, s.width * 2.3, s.height * 1.1, right.multiplyScalar(s.width * 0.6))
      }
      // Portrait: shelf in the top ~70% of the view. Don't back up further than
      // this or the desk chair ends up between the camera and the shelf.
      return frameSurface(camera, s, s.width * 1.15, s.height * 1.45, new Vector3(0, -s.height * 0.19, 0))
    }
    case 'projects':
      return frameSurface(camera, PROJECTS_BOARD, PROJECTS_BOARD.width * 1.1, PROJECTS_BOARD.height * 1.1)
    case 'achievements':
      return frameSurface(camera, ACHIEVEMENTS_FRAME, ACHIEVEMENTS_FRAME.width * 1.15, ACHIEVEMENTS_FRAME.height * 1.15)
    default: {
      const offset = OVERVIEW.position.clone().sub(OVERVIEW.target).multiplyScalar(overviewZoom(camera.aspect))
      return { position: OVERVIEW.target.clone().add(offset), target: OVERVIEW.target }
    }
  }
}

export function CameraRig() {
  const controls = useRef<CameraControls>(null)
  const focus = useStore((s) => s.focus)
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)
  const move = useRef(0)

  useEffect(() => {
    const c = controls.current
    if (!c) return
    const id = ++move.current
    const { position, target } = getShot(focus, camera)

    // Limits clamp programmatic moves too, so lift them while flying around.
    Object.assign(c, NO_LIMITS)
    c.enabled = focus === 'overview'

    c.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, true).then(() => {
      // Only restore limits if no newer move started in the meantime.
      if (id === move.current && focus === 'overview') Object.assign(c, overviewLimits(camera.aspect))
    })
    // Re-run on resize so the laptop shot keeps fitting the screen.
  }, [focus, camera, size.width, size.height])

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={0.6}
      // No panning, so visitors can't drag the room off screen.
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.NONE, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  )
}
