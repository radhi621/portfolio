// What the visitor's device and settings ask of us, read once at start-up.

const params = new URLSearchParams(window.location.search)

/**
 * The visitor asked their system for less motion (or ?motion=reduced, to
 * preview). Decorative animation stops; things that explain what's happening
 * (camera moves, door opening) get shorter instead.
 */
export const REDUCED_MOTION =
  params.get('motion') === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Phones and small tablets: render at lower resolution with smaller shadow and floor textures. */
export const SMALL_SCREEN = Math.min(window.innerWidth, window.innerHeight) < 700

/** Shadow map size for the scene's main light. */
export const SHADOW_MAP_SIZE = SMALL_SCREEN ? 1024 : 2048

// Lets CSS switch its animations off too (see index.css).
if (REDUCED_MOTION) document.documentElement.classList.add('reduce-motion')
