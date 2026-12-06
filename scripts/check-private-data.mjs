// Runs before `npm run deploy`: stops the deploy if your private data is missing,
// so the hosted site never goes out with the placeholder profile or without the CV.
// These files are ignored by git on purpose; they only exist on your computer.
import { existsSync } from 'node:fs'

const required = [
  ['src/data/profile.local.ts', 'your real profile (copy src/data/profile.example.ts and fill it in)'],
  ['public/cv.pdf', 'your CV, served at /cv.pdf'],
]

const missing = required.filter(([file]) => !existsSync(new URL(`../${file}`, import.meta.url)))
if (missing.length > 0) {
  console.error('Not deploying: these private files are missing (they are git-ignored, so a fresh clone has none):')
  for (const [file, what] of missing) console.error(`  - ${file}: ${what}`)
  process.exit(1)
}
console.log('Private data found: deploying with your real profile and CV.')
