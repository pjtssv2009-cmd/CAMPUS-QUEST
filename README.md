# CAMPUS QUEST — The Ultimate Student Challenge

**Tagline:** *Play. Think. Master. Conquer.*

A complete, offline-ready, light-mode isometric 2.5D college adventure featuring **10 playable HTML5 arcade, puzzle, physics, and strategy games**, a **5-skill Skill Fusion system**, and a **3-stage Campus Championship Arena**.

---

## Local Setup & Offline Build

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`.

### Production Build (Offline Ready)

```bash
npm run build
npm run preview
```

---

## Campus Locations & Implemented Games

| Campus Building | Games | Primary Skill | Controls |
| :--- | :--- | :--- | :--- |
| **Brain Arena (`1`)** | **Memory Matrix**, **Number Fusion** | Memory / Strategy | Mouse/Touch tiles · `Arrows`/`WASD`/Swipe |
| **Innovation Lab (`2`)** | **Circuit Master**, **Shape Architect** | Logic / Creativity | Click to rotate · Drag & `R` to rotate |
| **Strategy Zone (`3`)** | **Campus Escape**, **Route Genius** | Strategy / Memory | Click-slide or `Arrows` · `WASD`/`Arrows` |
| **Sports Arena (`4`)** | **Deadline Dash**, **Tower Builder** | Reflexes / Creativity | `Space`/`Up`/Click Jump · `S` Slow-Mo · `Space`/Click Drop |
| **Finance Hub (`5`)** | **Money Master** | Strategy | Marketplace basket click/remove |
| **Knowledge Center (`6`)** | **Knowledge Battle** *(sole quiz game)* | Logic | 4-option click/tap · 15s per round |
| **Central Garden (`F`)** | **Skill Fusion Matrix** | All 5 Skills | Inspect functional cross-game unlocks |
| **Championship Arena (`7`)** | **3-Stage Championship** | Memory + Logic + Reflexes | Unlocks after clearing the 6 Core Games |

---

## Skill Fusion System

- **Memory:** Grants Sequence Preview replays in *Memory Matrix*.
- **Logic:** Grants Circuit Hints in *Circuit Master*.
- **Strategy:** Grants Undo Move in *Campus Escape* and *Number Fusion*.
- **Creativity:** Grants Shape Placement Hints in *Shape Architect*.
- **Reflexes:** Grants temporary Slow-Motion (`S` key or button) in *Deadline Dash*.

---

## Concise Competition Presentation Script

> “**CAMPUS QUEST** reimagines college skill-building as a genuine, Monument Valley–inspired isometric arcade adventure—not a static quiz portal. Players explore eight sunlit campus landmarks to play ten distinct HTML5 games: real-time Canvas physics in *Deadline Dash* and *Tower Builder*, deterministic BFS circuits in *Circuit Master*, sliding vehicles in *Campus Escape*, tangram assembly in *Shape Architect*, 2048-style *Number Fusion*, *Route Genius* mazes, *Memory Matrix*, a ₹5,000 *Money Master* shopping simulation, and *Knowledge Battle*—our sole 1v1 quiz duel against simulated bot AURA-Sim.
>
> Our core mechanic, **Skill Fusion**, links every game together: skills earned in one building unlock functional abilities like Slow-Motion, Circuit Hints, and Undo Moves inside other games, culminating in a 3-stage **Campus Championship**.”
