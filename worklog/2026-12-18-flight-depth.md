# Flight depth, touch navigation and G Coin

## Release checkpoint

Pack `arclight-neon-bbfb9a06b6da` passed all 11 qualification stages and both bundle verifiers. See [the report](qualification-report.json) for the exact standalone SHA-256. The fallback is Worker version `73b831c6-1cd4-4a05-b024-13f920dceab7`, pack `arclight-neon-f4ba101a52f8`. The 1366 by 768 adaptive route completed three transits at 56.38 fps average with 32.9 ms p95 frame intervals on the local laptop. A separate geometry test in tests/collection-view.test.mjs covers all fleet pod coordinates and cancellation.

## What changed

* The three sectors share the existing filtered noise volume. The stellar sphere maintains a fixed bearing. The new foreground samples two layers of dust along each view ray on a 136 by 76 grid. Three ranges of short velocity streaks wrap in world space. Simulation coordinates and gate routes are unchanged.
* Kepler has more near-cloud structure. Vesper and Umbra use separate curved upper decks with a smooth fade and no extra draw outside 9.4 km altitude. The lower decks carry their own relief. The three companion worlds use local 3D terrain normals. Tide and Rime have raised crater edges with gradients evaluated on the sphere, plus finer material detail. The orbital clearance and landing rules are unchanged.
* The first touch near the center of either puck establishes neutral. Only a deliberate stroke takes over from autopilot. Throttle and roll have cross-axis dead zones. Touch release applies stronger damping at the 120 Hz physics step. Duplicate resize events share one frame, the portrait camera transition is continuous and the phone quality scale is relative to the display budget.
* On the star chart a single finger orbits, two pan and pinch. The inverse projection keeps the point below the midpoint anchored. Lifting one finger reassigns the remaining contact. A cancelled pointer or lost capture never selects a target.
* G Coin uses three instanced batches for the mechanical locks, coins and glows. The old GLB files stay available as source assets. The new mint geometry replaces their runtime imports. The arcs sample collection progress and the actual rotated pod positions for each craft. Reduced motion suppresses the flying coins and the moving receipt. Banking and pickup have distinct sound cues. The spacecraft use existing panel masks and the planetary reflection to accent their edges and canopy without adding a texture read or draw.
* The vault shows secured funds, cargo, the next multiplier, upgrade costs and recent deposits. The station button uses the existing flight planner. The brake prompt projects the current velocity through the remaining collection time, so a course change can change the advice. Awards, cooldown, loss, storage and docking rules still belong to the existing simulation.

## Reproduction

Run each browser job separately on a quiet GPU. Local evidence goes under the ignored review directory.

```powershell
npm.cmd run qualify
npm.cmd run verify:bundles
node tools/check-thumb-flight.mjs
node tools/check-collection.mjs collection
node tools/check-collection.mjs collection-wide desktop
node tools/check-horizon.mjs release
node tools/record-orbit.mjs
node handoff/probe.mjs Arclight.html 1366 768 --transit
node handoff/probe.mjs Arclight.html 1920 1080 --transit
```

The collection test places the craft near Kepler Spire Alpha, waits for actual transfer, checks the in-flight receipt, opens the vault and engages station autopilot. It then stages an approach inside relay range to test the bank action and verifies exactly one receipt. The recording uses staged starts, the flight camera and game audio in an isolated profile. No player data is imported. The HUD is HTML and appears in the guide captures, outside the recorded WebGL canvas.

## Evidence and limits

* The 760 by 277 CSS pixel DPR 2 collection case at the same coordinates and 1520 by 554 backing resolution went from 35 draws and 249,495 triangles to 31 draws and 225,389 triangles. A capture is a scene sample, not a frame-rate guarantee. The standalone build went from about 15.06 to 14.36 MB as reported by the build tool.
* The first per-pixel dust implementation was rejected after a short 37 fps test. The grid version reached 60 fps at an adaptive 1398 by 509 in that repeat. Screenshots and instrumentation are in the companion flight guide and local review directory.
* Automated mobile coverage uses Chrome touch emulation on a laptop. Thermal throttling, thumb comfort, real device frame pacing and browser safe-area behavior require a physical handset. The principal open test is a sustained flight on the target Android phone with the browser bar both shown and hidden.
