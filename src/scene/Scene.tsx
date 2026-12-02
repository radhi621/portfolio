import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Experience } from './Experience'
import { SMALL_SCREEN } from '../device'
import { useStore } from '../store'

// The whole 3D part. The app loads this lazily, so the page (boot screen,
// Quick View) shows before the 3D libraries have downloaded.

export default function Scene() {
  return (
    <Canvas
      shadows
      dpr={SMALL_SCREEN ? [1, 1.5] : [1, 2]}
      gl={{ alpha: true }}
      // Start far away so the first camera move is a fly-in.
      // near 0.5 (not 0.1) keeps depth precise out to the street, so distant surfaces don't flicker.
      camera={{ position: [16, 12, 18], fov: 40, near: 0.5, far: 1500 }}
      role="img"
      aria-label="A 3D scene: a house shaped like an old computer, and the room inside it. Use the Jump to menu (press Tab) to visit each part."
    >
      <Suspense fallback={null}>
        <Experience />
        <ReadySignal />
      </Suspense>
    </Canvas>
  )
}

/** Tells the boot screen the scene has drawn its first frames (inside Suspense, so after loading). */
function ReadySignal() {
  const setSceneReady = useStore((s) => s.setSceneReady)
  const frames = useRef(0)
  useFrame(() => {
    if (++frames.current === 3) setSceneReady()
  })
  // Background tabs may never run frames; don't hold the boot screen forever.
  useEffect(() => {
    const id = setTimeout(setSceneReady, 4000)
    return () => clearTimeout(id)
  }, [setSceneReady])
  return null
}
