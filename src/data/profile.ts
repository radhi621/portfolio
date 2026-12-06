// The portfolio's personal data, as the rest of the app imports it.
//
// '#profile' points at profile.local.ts when that file exists (your real data,
// ignored by git), and at profile.example.ts (placeholders) when it doesn't, as
// in a fresh clone of the public repo. The switch is in vite.config.ts (the
// build) and tsconfig.app.json (type checking).

export { profile } from '#profile'
export type * from './profileTypes'
