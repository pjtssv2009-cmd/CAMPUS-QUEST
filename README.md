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
- **Mission Controls:**
  - **Laser Protocol (`1`):** Click 3D glass mirrors to rotate reflection angles.
  - **The Locked Lab (`2`):** Click 3D objects in the lab room to inspect clues, collect up to 4 items, set the 3 symbol dials (`SUN → HEX → WAVE`), and unlock the exit door.
  - **Bridge Engineer (`3`):** Click 3D bridge slots (or slot buttons) within the 5-beam budget, then click **Test Bridge** to drive the delivery truck across.
  - **Deadline Rush (`4`):** `A`/`D` or `Left`/`Right` arrows to switch lanes · `Space`/`Up` to Jump · `S` for Reflexes Slow-Motion.
  - **Drone Commander (`5`):** `WASD`/Arrows horizontal flight · `Space` Ascend · `Shift` Descend (or on-screen flight pad).
  - **Power Crisis (`6`):** Click 3D buildings or relay switches to power all 5 critical campus zones within `120 MW`.
  - **Knowledge Showdown (`7`):** Click/tap one of 4 answers per timed question against simulated rival `AURA-Sim`.

---

## Verified Mission List & Living Campus Transformations

1. **Laser Protocol (Innovation Laboratory):** 3 solvable 3D optical laser reflection layouts; unlocks and illuminates the Innovation Lab dome.
2. **The Locked Lab (Engineering Department):** Raycasted 3D escape room with 4-slot inventory and mechanical symbol lock; opens the Engineering wing.
3. **Bridge Engineer (Sports Ground & Canal):** 5-beam budget structural puzzle with animated delivery truck test; restores the 3D canal bridge.
4. **Deadline Rush (Central Library Promenade):** 3-lane 3D third-person campus runner (`560m`, `50s` timer); delivers missing documents.
5. **Drone Commander (Drone Landing Area):** 6-ring 3D drone obstacle course with battery & altitude controls; docks supply drone on helipad.
6. **Power Crisis (Energy Control Center):** `120 MW` campus power network redistribution; lights up all campus streetlights.
7. **Knowledge Showdown (Grand Auditorium):** Sole quiz mission—10 randomized questions from a 25-question bank in a 3D Auditorium duel against simulated rival `AURA-Sim`.
8. **Innovation Festival Stage:** Unlocks once all 7 missions are restored, launching the orbiting 3D Festival Celebration (`CAMPUS RESTORED`).

---

## Short Competition Presentation Script

> “Hours before the annual Innovation Festival, a campus-wide cascade seals labs, cuts power, breaks the supply bridge, and scatters exam filings. **CAMPUS QUEST** puts you inside a sunlit, Monument Valley–inspired Three.js 3D university where every mission physically restores the world around you.
>
> Instead of flat quiz screens, six of our seven missions are genuine 3D WebGL challenges—reflecting laser optics, escaping a raycasted lab, engineering a load-bearing bridge, sprinting down a 3D promenade, piloting a cargo drone through sky rings, and balancing a 120 MW microgrid—alongside one competitive Auditorium Knowledge Showdown against our simulated rival AURA-Sim. Every restored building illuminates and transforms the shared 3D campus in real time until the Innovation Festival launches on the main stage.”
