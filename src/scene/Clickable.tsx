import { useEffect, useRef, type ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { Color, Mesh, MeshStandardMaterial, type Group } from 'three'
import { useStore } from '../store'

const HIGHLIGHT = new Color('#ffffff')

interface ClickableProps {
  /** Tooltip text shown while hovering. */
  label: string
  onSelect: () => void
  /** Turn interaction off (e.g. while already focused on this object). */
  disabled?: boolean
  children: ReactNode
}

/**
 * Wraps any group of meshes and makes it hoverable + clickable:
 * pointer cursor, a soft glow on every mesh inside, and a tooltip label.
 */
export function Clickable({ label, onSelect, disabled = false, children }: ClickableProps) {
  const group = useRef<Group>(null)
  const setHovered = useStore((s) => s.setHovered)

  const setGlow = (on: boolean) => {
    group.current?.traverse((obj) => {
      if (!(obj instanceof Mesh) || !(obj.material instanceof MeshStandardMaterial)) return
      const mat = obj.material
      // Self-lit parts (eyes, indicator lights) manage their own glow.
      if (mat.userData.keepEmissive) return
      if (mat.userData.baseEmissive === undefined) {
        mat.userData.baseEmissive = mat.emissive.clone()
        mat.userData.baseIntensity = mat.emissiveIntensity
      }
      if (on) {
        mat.emissive.copy(HIGHLIGHT)
        mat.emissiveIntensity = 0.12
      } else {
        mat.emissive.copy(mat.userData.baseEmissive)
        mat.emissiveIntensity = mat.userData.baseIntensity
      }
    })
  }

  const leave = () => {
    setGlow(false)
    setHovered(null)
    document.body.style.cursor = 'auto'
  }

  // Clear hover state if we get disabled while the cursor is on the object.
  useEffect(() => {
    if (disabled) leave()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled])

  return (
    <group
      ref={group}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        if (disabled) return
        e.stopPropagation()
        setGlow(true)
        setHovered(label)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        if (!disabled) leave()
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (disabled) return
        e.stopPropagation()
        leave()
        onSelect()
      }}
    >
      {children}
    </group>
  )
}
