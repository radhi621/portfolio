# 3D Portfolio

An interactive 3D portfolio built with React Three Fiber: a modern PC at real
size on a desk. Boot from the USB stick and you shrink down inside the case,
where every part is a section: RAM = skills, the GPU's display = projects, a
system screen = a live status dashboard (GitHub activity, what you're up to,
availability, a message box), a sensor panel = achievements. Bolt, a
little robot (predefined dialogue, no AI tokens), lives on the cooler's pump
screen and shows you around.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Deploy (Cloudflare Pages, free)

```bash
npm run deploy
```

This checks that `profile.local.ts` and `public/cv.pdf` exist (it refuses to
deploy the placeholders), builds the site, and uploads `dist/` with Cloudflare's
`wrangler` tool. The first run asks you to log in to Cloudflare and to pick or
create a Pages project. Security headers are in `public/_headers`.

Deploy this way rather than connecting the GitHub repo to Cloudflare: a build
from GitHub would not have your git-ignored data.

## Make it yours

Your personal data stays on your computer: it is **ignored by git**, so it never
goes to GitHub, and it is uploaded only with the built site.

```bash
cp src/data/profile.example.ts src/data/profile.local.ts   # then edit the copy
cp ~/path/to/your-cv.pdf public/cv.pdf
```

The build uses `profile.local.ts` when it exists and falls back to the
placeholders in `profile.example.ts` when it doesn't (as in a fresh clone).

| What | Where |
|---|---|
| Name, role, summary, experience, links, GitHub username | `src/data/profile.local.ts` |
| What you're up to now, and your availability / time zone (status dashboard) | `src/data/profile.local.ts` (`now`, `availability`) |
| Skills (one RAM stick per category, one chip per skill), projects (GPU display), achievements (sensor panel) | `src/data/profile.local.ts` |
| Cat fun facts (`funFacts`) and the game-controller hobbies card (`hobbies`) | `src/data/profile.local.ts` |
| CV PDF (download button) | put it at `public/cv.pdf` |
| Robot conversation | `src/data/dialogue.ts` |
| Guided tour stops and narration | `src/data/tour.ts` |
| The bedroom around the PC: sizes, positions and colours | `src/scene/bedroom/bedroomLayout.ts` |
| The desk setup (tower, 27" monitor, keyboard, mouse, printer) | `src/scene/house/deskLayout.ts` |
| What's inside the case, in real centimetres | `src/scene/pc/caseLayout.ts` |

## Structure

```
src/
  data/        profile + dialogue tree (content only)
  scene/house/ the desk outside: tower (with the BOOT USB stick), monitor + its desktop, keyboard, mouse, printer
  scene/pc/    the inside of the case (board, cooler, RAM, GPU, screens, shroud, fans, RGB); drawn
               small behind the tower's glass outside and scaled up as the place you explore
  scene/       Robot, CameraRig, Lights, Dust, Clickable, world-space layout constants
  laptop/      the status dashboard on the system screen (widgets + live GitHub data)
  boards/      HTML shown on the GPU display (projects) and sensor panel (achievements)
  ui/          2D overlay: dialogue box, skills panel, HUD (back button, tooltip, hint)
  store.ts     global state (camera focus, laptop page, dialogue node)
```

## Notes

- Visitors start at the desk (`src/scene/house/`): click the USB stick on top
  of the tower (or "Go inside") to boot into the case. Click the monitor to
  lean in and read its terminal, which also logs the sections you've explored.
  `/#room` skips the desk and opens straight inside the case.
- The RGB controller on the PSU shroud switches all the lighting between a
  rainbow cycle and a stealth all-white mode (`src/scene/pc/rgb.ts`).
- A green boot screen shows while the 3D part (loaded separately, about 320 kB
  gzipped) downloads; the rest of the page is about 80 kB gzipped.
- Accessibility: press Tab for a "Jump to" menu of everything clickable in the
  scene. Visitors whose system asks for reduced motion get no decorative
  animation and short camera moves; preview that with `?motion=reduced`.
- Soft sound effects (USB boot, fans, printer, Bolt's chirps) are
  synthesised in `src/audio.ts`, off by default; the speaker button turns them
  on and the choice is remembered in that browser.

- The exhaust fan inside, the mouse outside, the ⚡ Quick view button or `/#quick` open a plain
  2D page with everything on it — share that link with recruiters.

- Everything is built from primitives at real-world proportions. Parts could be
  swapped for Blender models (.glb with baked lighting) later.
- GitHub and LinkedIn block iframes, so the GitHub page uses GitHub's public API
  and the Links page opens new tabs.
- The HTML surfaces (system screen, GPU display, sensor panel) use drei `<Html occlude="blending">`: the
  HTML sits under the canvas, which cuts a see-through hole for it, so 3D
  objects in front cover it correctly. They render into a layer we create
  inside R3F's event element (`scene/htmlLayer.ts`). A stable target matters:
  if drei picks its own, React 19 races the portal root and content vanishes.
