// One synthwave sky for every visitor: a deep purple dome that glows pink and
// orange at the horizon, a striped retro sun behind the house, and a dark
// ground with a neon grid. Shared by the sky dome, the ground, the case fan
// and the lights, so the whole world matches.

export const SKY = {
  /** The dome's colours from straight up down to the horizon, then below it. */
  dome: {
    zenith: '#090118',
    high: '#1d0644',
    mid: '#4a0f6b',
    low: '#a3247c',
    glow: '#ff4f8b',
    horizon: '#ffb36b',
    underHorizon: '#5a1260',
    below: '#1b0838',
  },
  /** The striped sun, top to bottom. */
  sun: { top: '#ffe36e', middle: '#ff9a3d', bottom: '#ff3d81' },
  /** The ground plane and its neon grid lines. */
  ground: '#160632',
  grid: '#ff4fd8',
  /** Light coming into the room through the case fan. */
  fanLight: { color: '#ff7eb3', intensity: 1.0 },
}
