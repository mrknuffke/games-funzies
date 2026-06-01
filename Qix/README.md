# VOLTAIC QIX: TOURNAMENT PROTOCOL ⚡

A high-fidelity, client-side arcade game inspired by the legendary arcade classic *Qix*, upgraded with a rich glowing cyberpunk interface, procedural synthesizers, and manual power-up mechanics.

> [!NOTE]
> **DISCLAIMER:** This project is a lightweight, casual game development experiment built purely for entertainment and programming exploration. It is not a commercial product.

---

## Game Overview & Mechanics

You command a high-voltage vector drone. Your objective is to step off the safe perimeter, draw a path across the empty matrix grid, and loop back to claim **75.0% or more** of the grid territory.

### 👾 Hazards
1. **The Qix Swarms:** Floating, geometric vector swarms bouncing randomly within the unclaimed empty space. If a swarm touches your active drawing path before you secure a loop, your connection is breached, resulting in a system crash (life lost).
2. **The Sparx Crawlers:** Sentinel security charges that patrol along the secured perimeter border lines. If a Sparx collides with your drone, your vessel is shorted out (life lost).
3. **The Trail Fuse:** If you stop moving while drawing a trail, a high-temperature fuse will ignite at the start of your trail and crawl towards you. If it reaches your drone, you instantly explode. **Tip:** Resume moving to immediately extinguish the fuse!
4. **Grid Overcharge (Ramped Difficulty):** If you take too long to complete a level (over 90 seconds), the grid enters an overcharge state. High-frequency alarms trigger, the screen tints red, and fast, aggressive **Red Sparx** units spawn to hunt you down.

### 🟢 Power-ups Beacons (Manual Collection & Activation)
Power-ups spawn periodically on the board. Secure them inside your captured territory to add them to your inventory:
- **`🟢 SHIELD CORE` (Passive):** Automatically absorbs one hit. When breached, wipes your current drawing path and teleports you back to the safe boundary start.
- **`🔵 TEMP FREEZE` (Trigger with `F`):** Initiates a matrix chrono decay lock, freezing all active Qix swarms in place for 4.0 seconds. Frozen swarms glow icy cyber-blue.
- **`🟣 NITRO DRIVE` (Trigger with `E`):** Redlines your drone engine, removing drawing speed limits for 6.0 seconds. Blazes a path through empty space with glowing purple electricity.
- **`💥 EMP SHOCK` (Trigger with `Q`):** Instantly discharges a high-energy EMP shockwave expanding outwards from your vessel. Disintegrates all active Sparx on the board and shoves Qix swarms back, acting as a tactical panic button.

---

## System Controls

- **Move Drone:** `▲` `▼` `◀` `▶` or `W` `A` `S` `D`
- **Draw Trails:**
  - **Fast Draw (1x Points):** Hold `SPACE` while moving.
  - **Slow Draw (2x Points):** Hold `SPACE` + `SHIFT` while moving.
- **Manual Power-up Keys:**
  - **EMP Shockwave:** Press `Q`
  - **Nitro Speed-drive:** Press `E`
  - **Temporal Freeze:** Press `F`
- **Simulation Control:**
  - **Pause/Resume:** `P` or `ESC`
  - **Mute/Unmute Audio Synth:** `M`
  - **Restart Game (Game Over):** `R`

---

## Setup & Running

**Voltaic Qix** is 100% serverless and self-contained! 
1. Open the `/Users/davidknuffke/Documents/Programming/Games/Qix` folder.
2. Double-click `qix.html` or drag-and-drop it into any web browser (Chrome, Firefox, Safari, Edge).
3. Click **BOOT MATRIX PROTOCOL** to trigger the Web Audio synthesis engine and start playing!
