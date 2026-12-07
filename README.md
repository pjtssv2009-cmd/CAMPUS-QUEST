# CAMPUS QUEST — The Ultimate Student Challenge

**Tagline:** *Your choices. Your skills. Your future.*

An interactive, light-mode isometric strategy-adventure browser game built with React, Vite, procedural SVG architecture, Web Audio API synthesis, and LocalStorage persistence.

---

## Setup & Running Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

---

## Controls

- **Mouse / Touch:** Click any of the five pastel campus buildings (or the central Capstone Spire once unlocked) to watch your student character walk along the garden pathways and enter the zone.
- **Keyboard Shortcuts (Campus Exploration):**
  - `1` — Brain Arena (Intelligence)
  - `2` — Career Quest (Career Readiness)
  - `3` — Knowledge Battle (Knowledge · 1v1 vs Simulated Rival)
  - `4` — Money Master (Financial Literacy)
  - `5` — Campus Survival (Life Skills · Future Echo)
  - `6` — Ultimate Capstone Spire (Unlocks after all 5 zones are completed)
  - `F` — Open Skill Fusion Constellation
  - `M` — Toggle Procedural Audio
  - `Esc` — Close active overlay or open Pause Menu
  - `Tab` + `Enter` — Navigate buildings via keyboard focus

---

## Gameplay Walkthrough

1. **Main Menu & Explorer Profile:** Choose **Start Journey**, enter a display name, and select one of three original illustrated student avatars (*Aria*, *Rohan*, or *Mira*). Progress automatically saves in `localStorage`.
2. **Explore the Isometric Campus:** Guide your 3D-shaded student character across the warm sunlit courtyard to each of the five architectural pavilions:
   - **Brain Arena:** Play interactive mind-games including a **Neural Matrix Recall Grid** (3×3 & 4×4), a live **Digital Logic Gate Circuit** (`AND` / `NOT`), a **4-Bit Binary Opcode Switchboard**, and timed **ML Batch & Gradient Math**.
   - **Career Quest:** Hunt real **Python/ML Data Leakage & Binary Search bugs**, assemble a **leak-free ML Pipeline**, and navigate **BE/B.Tech technical interview trade-offs**.
   - **Knowledge Battle:** Compete in a timed 6-round 1v1 showdown with combo streaks against **AURA-Sim** (a clearly labeled simulated local bot) across DSA, Machine Learning, Data Science metrics, DBMS/SQL, Operating Systems, Python, and Computer Networks.
   - **Money Master:** Allocate a ₹5,000 student & Cloud GPU budget across five categories and stress-test your emergency buffer against a surprise Cloud GPU / NVMe hardware crash.
   - **Campus Survival:** Navigate a BE/B.Tech/BCA hackathon & viva crunch day with **Future Echo** charges to preview deterministic consequences before committing.
3. **Skill Fusion Matrix:** Open the circular Skill Fusion constellation (`F`) to inspect how skills earned in one building unlock functional advantages in others (extra timer seconds, academic hints, bonus interview retries, shock-expense discounts, and energy recovery).
4. **Ultimate Capstone Spire:** After completing all 5 zones, enter the central spire to face a 4-stage finals week crisis where your Skill Fusion unlocks superior choices and leads to one of three endings (*The Balanced Achiever*, *The Academic Specialist*, or *The Developing Explorer*).
