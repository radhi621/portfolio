import { useEffect, useState } from 'react'
import { REDUCED_MOTION } from '../device'

const TYPE_SPEED_MS = 22

/**
 * Reveals `text` one character at a time. Returns the visible part, whether
 * it's finished, and skip() to show it all at once. Callers re-mount it per
 * line of text (via `key`), so the count starts at 0. With reduced motion the
 * whole text shows at once.
 */
export function useTypewriter(text: string) {
  const [count, setCount] = useState(REDUCED_MOTION ? text.length : 0)

  useEffect(() => {
    const id = setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          clearInterval(id)
          return c
        }
        return c + 1
      })
    }, TYPE_SPEED_MS)
    return () => clearInterval(id)
  }, [text])

  return { visible: text.slice(0, count), done: count >= text.length, skip: () => setCount(text.length) }
}
