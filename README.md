<div align="center">

# 3D Portfolio — Step Inside the PC

**An interactive developer portfolio built as a real-scale gaming PC you can shrink down and explore.**

Boot from the USB stick, fly through the glass side panel, and discover skills, projects and achievements
as the components of the machine itself, guided by Bolt, a small robot that lives on the cooler's screen.

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflarepages&logoColor=white)

<br>

<img src="docs/desk.jpg" alt="The desk: a gaming PC, a 27-inch monitor with a working terminal, a keyboard and a CV printer" width="820">

</div>

---

## Overview

Most portfolios are a page of text. This one is a place. Visitors start at a desk in a sunny bedroom, with a
modern PC built at real-world proportions. Plugging in the **BOOT** USB stick shrinks them down and flies the
camera inside the case, where every component is a section of the portfolio.

It is built to be **memorable for curious visitors and fast for busy recruiters**: a one-click
**Quick view** turns everything into a clean, printable 2D page.

<table>
  <tr>
    <td width="50%"><img src="docs/inside.jpg" alt="Inside the case: RGB fans, RAM sticks, the GPU display, the status screen and Bolt the robot"></td>
    <td width="50%"><img src="docs/dashboard.jpg" alt="The status dashboard: availability, local time, live GitHub activity and a message box"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Inside the case</b>: every part is a section</sub></td>
    <td align="center"><sub><b>Status dashboard</b>: live GitHub data and availability</sub></td>
  </tr>
</table>

## Features

| Component | What it shows |
|---|---|
| 🧠 **RAM sticks** | Skills: one stick per category, one chip per skill, each with a level and a note |
| 🎮 **GPU display** | Projects, with links to the code and live demos |
| 🖥️ **System screen** | A live status dashboard: availability, local time, GitHub activity, top languages, recent repositories and a message box |
| 🏆 **Sensor panel** | Achievements and certifications, styled as an arcade high-score table |
| 🤖 **Bolt** | A friendly guide with a scripted dialogue tree and a narrated guided tour (no AI model, so no API costs) |
| 🐱 **The cat** | Asleep on the warm graphics card; pet her for fun facts. The game controller beside her opens the hobbies |
| ⌨️ **Desk terminal** | A working shell on the monitor: `help`, `about`, `projects`, `open 2`, `cv`, `neofetch`… |
| 🖨️ **Printer** | Prints the CV, then downloads it as a PDF |
| 🌈 **RGB controller** | Switches all lighting between a rainbow cycle and a calm stealth-white mode |
| ⚡ **Quick view** | The whole portfolio on one plain, accessible page, shareable at `/#quick` |

<div align="center">
<img src="docs/projects.jpg" alt="The projects display on the graphics card, styled as a green terminal" width="720">
<br><sub>The projects, shown on the graphics card's display</sub>
</div>

## Highlights

- **Fast first load.** The page shows in about 90 kB (gzipped); the 3D scene, which is mostly three.js
  (about 320 kB gzipped), loads separately behind an on-theme boot screen that offers the Quick view straight away.
- **Accessible.** Press <kbd>Tab</kbd> for a "Jump to" menu of everything clickable. Visitors who ask their
  system for reduced motion get no decorative animation and shorter camera moves (preview with `?motion=reduced`).
  Sound effects are off by default.
- **Works on phones.** Touch controls, lower render resolution on small screens, and a terminal that
  opens the on-screen keyboard.
- **Secure by default.** A strict Content-Security-Policy and security headers, self-hosted fonts and no
  third-party scripts. The only outside service the browser contacts is GitHub's public API.
- **Private by design.** Personal details live in git-ignored files and are uploaded only with the built site,
  so they never appear in this repository or its history.
- **Built from primitives.** Every object is modelled in code at real-world scale (in centimetres), with no
  downloaded 3D assets. Sound effects are synthesised with the Web Audio API.

## Tech stack

| Area | Tools |
|---|---|
| 3D | [three.js](https://threejs.org), [React Three Fiber](https://r3f.docs.pmnd.rs), [drei](https://drei.docs.pmnd.rs) |
| UI | [React 19](https://react.dev), [Tailwind CSS 4](https://tailwindcss.com), [Zustand](https://zustand.docs.pmnd.rs) for state |
| Tooling | [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [oxlint](https://oxc.rs) |
| Data | GitHub REST API (public, no token) |
| Hosting | [Cloudflare Pages](https://pages.cloudflare.com) (free tier) with `wrangler` |

## Getting started

Requires [Node.js](https://nodejs.org) 22.18 or newer (the build reads your profile file as TypeScript directly).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

A fresh clone runs straight away with placeholder content. Open `/#room` to skip the desk and start
inside the case, or `/#quick` for the Quick view.

## Make it yours

Your personal data stays on your computer: it is **ignored by git**, so it never goes to GitHub, and it is
uploaded only with the built site.

```bash
cp src/data/profile.example.ts src/data/profile.local.ts   # then edit the copy
cp ~/path/to/your-cv.pdf public/cv.pdf
```

The build uses `profile.local.ts` when it exists and falls back to the placeholders in `profile.example.ts`
when it doesn't (as in a fresh clone).

| What | Where |
|---|---|
| Name, role, summary, experience, links, GitHub username | `src/data/profile.local.ts` |
| What you're up to now, and your availability / time zone (status dashboard) | `src/data/profile.local.ts` (`now`, `availability`) |
| Skills (one RAM stick per category, one chip per skill), projects (GPU display), achievements (sensor panel) | `src/data/profile.local.ts` |
| Cat fun facts (`funFacts`) and the game-controller hobbies card (`hobbies`) | `src/data/profile.local.ts` |
| CV PDF (download button and printer) | `public/cv.pdf` |
| Robot conversation | `src/data/dialogue.ts` |
| Guided tour stops and narration | `src/data/tour.ts` |
| The bedroom around the PC: sizes, positions and colours | `src/scene/bedroom/bedroomLayout.ts` |
| The desk setup (tower, 27" monitor, keyboard, mouse, printer) | `src/scene/house/deskLayout.ts` |
| What's inside the case, in real centimetres | `src/scene/pc/caseLayout.ts` |

## Deploy (Cloudflare Pages, free)

```bash
npm run deploy
```

This checks that `profile.local.ts` and `public/cv.pdf` exist (it refuses to deploy the placeholders),
builds the site, and uploads `dist/` with Cloudflare's `wrangler` tool. The first run asks you to log in to
Cloudflare and to pick or create a Pages project. Security headers are in `public/_headers`.

Deploy this way rather than connecting the GitHub repository to Cloudflare: a build from GitHub would not
have your git-ignored data.

## Project structure

```
src/
  data/        profile (example + your local copy), dialogue tree, tour (content only)
  scene/house/ the desk outside: tower (with the BOOT USB stick), monitor + its desktop, keyboard, mouse, printer
  scene/pc/    the inside of the case (board, cooler, RAM, GPU, screens, shroud, fans, RGB); drawn
               small behind the tower's glass outside and scaled up as the place you explore
  scene/       Robot, CameraRig, Lights, Dust, Clickable, world-space layout constants
  laptop/      the status dashboard on the system screen (widgets + live GitHub data)
  boards/      HTML shown on the GPU display (projects) and sensor panel (achievements)
  ui/          2D overlay: boot screen, dialogue box, skills panel, Quick view, HUD
  store.ts     global state (camera focus, dialogue node, tour, sound)
scripts/       deploy safety check
public/        static files and security headers
```

## Under the hood

- **Two scales, one model.** The inside of the case is drawn small behind the tower's glass at the desk, and
  the same components are scaled up as the place you explore, so outside and inside always match.
- **HTML on 3D surfaces.** The system screen, GPU display and sensor panel use drei
  `<Html occlude="blending">`: the HTML sits under the canvas, which cuts a see-through hole for it, so 3D
  objects in front cover it correctly. They render into a layer created inside R3F's event element
  (`scene/htmlLayer.ts`); a stable target matters, because if drei picks its own, React 19 races the portal
  root and the content vanishes.
- **Accurate picking over HTML.** Pointer positions are measured against the canvas rectangle rather than the
  element under the cursor, so hovering an HTML screen never targets the wrong 3D object (`scene/Scene.tsx`).
- **No embeds.** GitHub and LinkedIn block iframes, so the dashboard reads GitHub's public API (cached per
  visit) and links open in new tabs.
- **Room to grow.** Parts are built from primitives and could later be swapped for Blender models
  (`.glb` with baked lighting).
