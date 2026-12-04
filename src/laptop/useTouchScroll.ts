import { useEffect, type RefObject } from 'react'

/**
 * Finger-drag scrolling for a scroll area inside a 3D screen.
 *
 * The screens are real HTML tilted in 3D (drei <Html transform>). Phone
 * browsers, Safari especially, won't scroll content inside 3D-transformed
 * layers, and the camera controls claim touch gestures on the page. So for
 * touch and pen we scroll it ourselves: the content follows the finger, with
 * the screen's on-screen scale taken into account. The mouse and its wheel
 * keep working natively.
 */
export function useTouchScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let startY = 0
    let startTop = 0
    let pointer: number | null = null

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      pointer = e.pointerId
      startY = e.clientY
      startTop = el.scrollTop
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return
      // On-screen pixels per CSS pixel of the content (the screen is scaled down in 3D).
      const scale = el.getBoundingClientRect().height / el.offsetHeight || 1
      el.scrollTop = startTop - (e.clientY - startY) / scale
      e.preventDefault()
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === pointer) pointer = null
    }

    el.style.touchAction = 'none'
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [ref])
}
