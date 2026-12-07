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
- **Mission Controls (Illustrated 2D Canvas & SVG Mini-Games with Visual Briefings):**
  - **Laser Protocol (`1`):** Pure 2D HTML5 Canvas optical laboratory across 3 levels (`1` mirror intro, dichroic beam splitter with Amber/Sky beams, and dual rail-sliding mirrors with 3 simultaneous receivers).
  - **Mystery Lab (`2`):** Illustrated 2D SVG escape room. Inspect the Breaker, Tool Rack (`Key Blade`), Drawer (`Key Bow`), combine key parts in the 4-slot inventory to forge the `Master Brass Key`, unlock the Instrument Cabinet (`Prism Lens`), decode the microscope cipher (`SUN → HEX → WAVE`), unlock the Symbol Safe (`Exit Core`), and open the Armored Exit.
  - **Bridge Engineer (`3`):** Pure 2D HTML5 Canvas side-view river gorge bridge builder across 3 levels (budgets `$3`, `$5`, `$7`) using deterministic anchor/deck support rules and an animated delivery truck crossing.
  - **Deadline Rush (`4`):** Pure 2D HTML5 Canvas side-scrolling adventure platformer (`A`/`D` or `Left`/`Right` to move · `Space`/`Up` to Jump · `R` restart · `S` Reflexes slow-motion) with multi-layer parallax campus scenery, moving platforms, staircases, 2 checkpoints, 6 required assignments, and 3 secret bonus notebooks before the CS-401 Classroom finish.
  - **Drone Rescue (`5`):** Pure 2D HTML5 Canvas side-scrolling aerial corridor (`WASD`/Arrows). Dodge cranes and weather balloons, grab `+24%` batteries, pick up the Emergency Package, and land on the Roof Helipad.
  - **Power Crisis (`6`):** Pure 2D HTML5 Canvas campus microgrid across 3 levels (`75 MW` Solar, `65/50 MW` Solar+Hydro twin-station, `75/70 MW` Festival Master Grid). Click cable switches to balance MW trunk limits and deploy Backup Batteries without overloading lines.
  - **Knowledge Showdown (`7`):** Pure 2D HTML5 Canvas Auditorium stage (`10` randomized questions from a `25`-question bank) against simulated computer rival `AURA-Sim`, featuring 3 one-time lifelines (`50/50`, `+10s Time`, `Skip`).

---

## Verified Mission List & Living Campus Transformations

1. **Laser Protocol (Innovation Laboratory):** 3 solvable 2D optical lab reflection levels with beam splitters and movable rail mirrors; restores the Innovation Lab dome.
2. **Mystery Lab (Engineering Department):** Illustrated 2D escape room with item combination, optical symbol cipher, and animated door escape; opens the Engineering wing.
3. **Bridge Engineer (Sports Ground & Canal):** 3-level 2D side-view river gorge bridge puzzle with animated delivery truck test; restores the 3D canal bridge.
4. **Deadline Rush (Central Library Promenade):** 2D side-scrolling platformer with parallax campus landmarks, moving platforms, checkpoints, 6 required assignments, and 3 secret bonus notebooks.
5. **Drone Rescue (Drone Landing Area):** 2D side-scrolling flight course with narrow arches, moving cranes/balloons, batteries, emergency package pickup, and helipad docking.
6. **Power Crisis (Energy Control Center):** 3-level 2D campus electricity puzzle with energy conservation, cable overload validation, animated current orbs, and backup batteries.
7. **Knowledge Showdown (Grand Auditorium):** Sole quiz mission—10 randomized questions from a 25-question bank on a 2D game-show stage against simulated rival `AURA-Sim` with 3 lifelines.
8. **Innovation Festival Stage:** Unlocks once all 7 missions are restored, launching the orbiting 3D Festival Celebration (`CAMPUS RESTORED`).

---

## Short Competition Presentation Script

> “Hours before the annual Innovation Festival, a campus-wide cascade seals labs, cuts power, breaks the supply bridge, and scatters exam filings. **CAMPUS QUEST** puts you inside a sunlit Three.js 3D university where every mission physically restores the campus world around you.
>
> Clicking any building launches a hand-crafted 2D HTML5 Canvas & SVG mini-game—routing chromatic laser optics, solving an illustrated escape room with tool combinations, engineering side-view river bridges, platforming across a parallax quad, piloting a rescue drone, and balancing a multi-station microgrid—alongside one 2D Auditorium Knowledge Showdown against our simulated rival AURA-Sim. Every restored building transforms the shared 3D campus in real time until the Innovation Festival launches on the main stage.”
