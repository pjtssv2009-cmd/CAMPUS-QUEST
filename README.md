# CAMPUS QUEST — The Ultimate Student Challenge

**Tagline:** *One Campus. One Crisis. One Champion.*

A real-time **Three.js / WebGL** 3D light-mode campus adventure game built with React, Vite, procedural PBR architecture, Web Audio synthesis, and LocalStorage persistence.

---

## Setup & Launch Instructions

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in any WebGL-enabled browser.

### Offline-Ready Production Build

```bash
npm run build
npm run preview
```

---

## Controls

- **3D Campus Exploration & Camera:**
  - `WASD` or `Arrow Keys` — Camera-relative student movement (hold `Shift` to sprint)
  - `Mouse Drag` — Orbit third-person camera | `Mouse Wheel` — Zoom in/out
  - `V` — Toggle Overview / Third-Person Camera | `G` — Toggle Objective Guidance Route
  - `Click` any 3D building or Minimap node — Auto-walk to entrance
  - `E` — Interact with nearby building | `1`–`7` Missions | `8` Festival Stage
  - `Esc` — Explorer Pause Menu (Skill Fusion, Records, Achievements, Settings) | `M` — Mute/Unmute Audio
- **Mission Controls (2.5D Orthographic Mini-Games with 5-Second Visual Tutorials):**
  - **Laser Protocol (`1`):** Fixed 2.5D isometric grid across 3 progressive levels (`2`, `3`, and `5` mirrors). Click 3D mirrors to rotate `90°` and route the beam around obstacles into the receiver.
  - **The Locked Lab (`2`):** Fixed 2.5D isometric escape room. Click highlighted 3D objects to flip the breaker, slide open the drawer (`Access Card`), inspect the microscope clue (`SUN → HEX → WAVE`), unlock the cabinet (`Brass Key`), set the 3 dials, and open the exit door using the 4-slot visual inventory.
  - **Bridge Engineer (`3`):** Fixed 2.5D side-view structural puzzle across 3 progressive levels (budgets `3`, `5`, `6`). Click deck/support slots to span gaps, then test-drive the 3D truck across.
  - **Deadline Rush (`4`):** 2.5D side-scrolling platformer (`A`/`D` or `Left`/`Right` to move · `Space`/`Up` to Jump · `R` to restart · `S` for Reflexes Slow-Motion) across platforms, gaps, stairs, 2 checkpoints, and 8 collectible assignment documents to reach the classroom.
  - **Drone Commander (`5`):** Fixed 2.5D isometric delivery flight at consistent cruise altitude (`WASD`/Arrows or on-screen pad). Fly through `4` checkpoint rings, pick up the supply package, avoid tower hazards, and land on the helipad before battery runs out.
  - **Power Crisis (`6`):** Fixed 2.5D isometric microgrid across 3 levels (`70 MW`, `100 MW`, `120 MW`). Click buildings or switches to balance active load with animated cable energy pulses and zero overload.
  - **Knowledge Showdown (`7`):** Fixed 2.5D orthographic game-show stage (`10` randomized questions from a `25`-question bank) featuring animated 3D podiums for the player and simulated rival `AURA-Sim`.

---

## Verified Mission List & Living Campus Transformations

1. **Laser Protocol (Innovation Laboratory):** 3 solvable 2.5D isometric optical laser reflection levels; unlocks and illuminates the Innovation Lab dome.
2. **The Locked Lab (Engineering Department):** Raycasted 2.5D isometric escape room with interactive 3D clues, mechanical symbol lock, and 4-slot SVG inventory; opens the Engineering wing.
3. **Bridge Engineer (Sports Ground & Canal):** 3-level 2.5D side-view structural puzzle with animated delivery truck test and failure feedback; restores the 3D canal bridge.
4. **Deadline Rush (Central Library Promenade):** 2.5D side-scrolling campus platformer with parallax architecture, checkpoints, obstacles, and 8 collectible documents.
5. **Drone Commander (Drone Landing Area):** Fixed-height 2.5D isometric drone course with 4 checkpoint rings, package pickup, battery management, and helipad docking.
6. **Power Crisis (Energy Control Center):** 3-level 2.5D isometric power grid redistribution (`70 MW` / `100 MW` / `120 MW`) with animated cable pulses; lights up campus streetlights.
7. **Knowledge Showdown (Grand Auditorium):** Sole quiz mission—10 randomized questions from a 25-question bank on a 2.5D game-show stage against simulated rival `AURA-Sim`.
8. **Innovation Festival Stage:** Unlocks once all 7 missions are restored, launching the orbiting 3D Festival Celebration (`CAMPUS RESTORED`).

---

## Short Competition Presentation Script

> “Hours before the annual Innovation Festival, a campus-wide cascade seals labs, cuts power, breaks the supply bridge, and scatters exam filings. **CAMPUS QUEST** puts you inside a sunlit, Monument Valley–inspired Three.js 3D university where every mission physically restores the world around you.
>
> Clicking any campus building launches a crisp, immediately readable 2.5D orthographic WebGL game with a 5-second visual tutorial—routing isometric laser optics, solving a raycasted 3D escape room, engineering a side-view load-bearing bridge, platforming across a 2.5D campus, piloting a fixed-altitude delivery drone, and balancing a multi-level microgrid—alongside one competitive 2.5D Auditorium Knowledge Showdown against our simulated rival AURA-Sim. Every restored building illuminates and transforms the shared 3D campus in real time until the Innovation Festival launches on the main stage.”
