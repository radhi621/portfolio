# 3D Portfolio

An interactive 3D room built with React Three Fiber. Visitors talk to a robot
(predefined dialogue, no AI tokens) and browse a CV, GitHub and links on a
laptop whose screen is real HTML.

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
| Skills (one book each on the bookshelf), projects (cork board), achievements (frame) | `src/data/profile.ts` |
| CV PDF (download button) | put it at `public/cv.pdf` |
| Robot conversation | `src/data/dialogue.ts` |

## Structure

```
src/
  data/        profile + dialogue tree (content only)
  scene/       3D: Room, Robot, Laptop, Bookshelf, WallBoards, CameraRig, Clickable, layout constants
  laptop/      the fake browser shown on the laptop screen + its pages
  boards/      HTML shown on the projects board and achievements frame
  ui/          2D overlay: dialogue box, skills panel, HUD (back button, tooltip, hint)
  store.ts     global state (camera focus, laptop page, dialogue node)
```

## Notes

- Every object in the room is a placeholder built from primitives. They will be
  swapped for Blender models (.glb with baked lighting) later.
- GitHub and LinkedIn block iframes, so the GitHub page uses GitHub's public API
  and the Links page opens new tabs.
- drei `<Html>` elements render into a stable portal (`htmlLayerRef`). Without
  it, React 19 races the portal root and the content randomly disappears.
