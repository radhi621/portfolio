# 3D Portfolio

An interactive 3D room, set inside a giant old PC and built with React Three
Fiber. Visitors talk to a robot
(predefined dialogue, no AI tokens) and browse a CV, GitHub and links on a
computer whose screen is real HTML.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Make it yours

| What | Where |
|---|---|
| Name, role, summary, experience, links, GitHub username | `src/data/profile.ts` |
| Skills (one RAM stick each), projects (green monitor), achievements (amber monitor) | `src/data/profile.ts` |
| Cat fun facts (`funFacts`) and guitar hobbies card (`hobbies`) | `src/data/profile.ts` |
| CV PDF (download button) | put it at `public/cv.pdf` |
| Robot conversation | `src/data/dialogue.ts` |
| Guided tour stops and narration | `src/data/tour.ts` |
| The bedroom around the PC: sizes, positions and colours | `src/scene/bedroom/bedroomLayout.ts` |

## Structure

```
src/
  data/        profile + dialogue tree (content only)
  scene/house/ the retro-computer house outside (case, CRT monitor, floppy door, keyboard porch, mouse)
  scene/       3D: Room, Robot, Laptop, Bookshelf, WallBoards, CameraRig, Clickable, layout constants
  laptop/      the fake browser shown on the computer screen + its pages
  boards/      HTML shown on the projects and achievements monitors
  ui/          2D overlay: dialogue box, skills panel, HUD (back button, tooltip, hint)
  store.ts     global state (camera focus, laptop page, dialogue node)
```

## Notes

- Visitors start outside a retro-computer house (`src/scene/house/`): click
  the floppy-disk door (or "Go inside") to enter the room. `/#room` skips the
  house and opens straight in the room.
- A green boot screen shows while the 3D part (loaded separately, about 320 kB
  gzipped) downloads; the rest of the page is about 80 kB gzipped.
- Accessibility: press Tab for a "Jump to" menu of everything clickable in the
  scene. Visitors whose system asks for reduced motion get no decorative
  animation and short camera moves; preview that with `?motion=reduced`.
- Retro sound effects (floppy drive, printer, Bolt's bleeps, key clicks) are
  synthesised in `src/audio.ts`, off by default; the speaker button turns them
  on and the choice is remembered in that browser.

- The door (or the ⚡ Quick view button, or `/#quick` in the URL) opens a plain
  2D page with everything on it — share that link with recruiters.

- Every object in the room is a placeholder built from primitives. They will be
  swapped for Blender models (.glb with baked lighting) later.
- GitHub and LinkedIn block iframes, so the GitHub page uses GitHub's public API
  and the Links page opens new tabs.
- The HTML surfaces (computer, wall monitors) use drei `<Html occlude="blending">`: the
  HTML sits under the canvas, which cuts a see-through hole for it, so 3D
  objects in front cover it correctly. They render into a layer we create
  inside R3F's event element (`scene/htmlLayer.ts`). A stable target matters:
  if drei picks its own, React 19 races the portal root and content vanishes.
