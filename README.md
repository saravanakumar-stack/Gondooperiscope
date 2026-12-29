# Gondola Periscope

A 4-level 2D HTML5 Canvas platformer themed around a mountain aerial tramway with swinging gondolas, cable-sheave periscopes, rotating prism stalks, safe corridors, reversing conveyors, crosswinds, and patrolling sentries.

## Features
- **4 Progressive Levels:** Snowy Mountain Station, Glacier Ridge, Cloudspire Towers, and Summit Citadel.
- **Core Mechanics:** Swinging aerial gondolas with momentum transfer, rotating prism stalks with directional preview beams and angle readouts, crystal reflectors, and illuminated safe corridors.
- **Dynamic Hazards:** Patrolling sentry AI with scanning cones and alert surges, reversing conveyor belts (`⇄ FWD` / `⇄ REV`), crosswind gusts (`≈ WIND`), spikes, and icicles.
- **Polish & Audio:** Layered parallax snowy peaks, alpine light rays, haul-cable damper beads, squash-and-stretch animations, particles, screen shake, and Web Audio API synthesized sound effects.
- **Responsive Design:** Scales cleanly in a `16:9` viewport with keyboard, mouse, and mobile touch controls.
- **State Management:** Centralized FSM supporting `MENU`, `LEVEL_SELECT`, `PLAYING`, `PAUSED`, `LEVEL_COMPLETE`, `VICTORY`, and `GAME_OVER`.

## Controls
- **Move:** `A` / `D` or `←` / `→` (or touch arrows)
- **Jump:** `W`, `↑`, or `Space` (or `▲` button)
- **Rotate Prism Stalk:** `E` nearby, or **Click** a prism directly (or `↻` button)
- **Periscope Beam:** Hold `Q` or `Shift` and aim with the mouse (or `◎` button)
- **Instant Restart:** `R` or the HUD/Pause restart button
- **Pause / Mute:** `Esc` or `P` / `M`
- **Quick Start / Advance:** `Enter` (`L` for Station Select from the title screen)

## Run Locally
Open `index.html` directly in any modern browser, or serve it with any static HTTP server:
```bash
npx serve .
```

## Deploy to Vercel
This is a zero-build static HTML5/CSS/JS site.
1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Keep Framework Preset set to **Other**, Build Command empty, and Output Directory `.`.
4. Click **Deploy**.
