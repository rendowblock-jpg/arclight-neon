# Neon · Continue low-orbit flight and mobile control work

**18 December 2026 · Working checkpoint · Awaiting device and visual acceptance**

Take over the existing implementation on `codex/low-orbit-flight` in `rendowblock-jpg/arclight-neon`. It builds on main `3633554273a4be1baa48dd6fb136f5ef22d40aad` (including PR #8). The code checkpoint is `17c007372f4dcb86346f61e805df0b46ebb19ef3`. The tip adds this brief, evidence and player guide. Starting on main alone loses the new work. If already merged, verify the files and pack before deciding which branch to continue.

The owner wants a convincing world at flight speed, a large clear view between the thumbs and repeatable precision on a landscape phone. The first ten seconds, a long bank by the atmospheric limb and the glide out of a jump matter more than an isolated hero frame. Finish those experiences before adding new content. Keep the offline game and browser build equivalent. Preserve saves, G Coin, all craft, mobile actions, assistance, audio, accessibility and the existing visual identity. No production change was made in this pass. Return a tested candidate for owner review before publishing.

**Read [Creative direction and engineering judgment](ASTRA-CREATIVE-DIRECTION.md) alongside this brief.** It shows how to evaluate changes against real flight frames, isolate causes and choose between competing ideas. The creative sketches are optional. Keep the priorities below.

## Start safely

In a clean cloud checkout use the following. For a dirty or divergent checkout preserve its work and create a separate worktree from the fetched branch. Never reset someone else's files. If the service has a fixed task branch, integrate the handoff branch there and check ancestry.

~~~sh
git status --short --branch
git fetch origin refs/heads/codex/low-orbit-flight:refs/remotes/origin/codex/low-orbit-flight
git switch -c codex/neon-orbit-finish origin/codex/low-orbit-flight
git merge-base --is-ancestor 17c007372f4dcb86346f61e805df0b46ebb19ef3 HEAD
git rev-parse HEAD
npm ci
npm run verify:ref
npm run verify:bundles
npm test
~~~

Use Node 22 or 24. On Windows use `npm.cmd`. Read [engineering rules](../AGENTS.md), [flight direction](../docs/09-FLIGHT-DIRECTION.md), [architecture](../docs/ARCHITECTURE-AND-SCALING.md), [the incoming brief](ASTRA-NEXT-WAVE.md) and [this pass's measured checkpoint](../worklog/2026-12-18-low-orbit.md). Older main-only instructions, media, probes and qualification reports describe earlier builds. Do not reapply historical patches. The tracked [guide](../guide/FLIGHT.md) and [comparison frames](orbit/README.md) give the current control vocabulary and visible problems. No zip, external asset job or secret is required.

## Work already in the code

- `src/platform/touch.js`, `input.js`, `src/index.html`, `ui.css`, `main.js` implement neutral first contact, 34 CSS px full travel, a 9% radial dead zone, an exponent of 1.55 and cross-axis suppression. The dedicated vertical throttle retains cruise. The horizontal roll control, Boost and Brake have independent owners. Releasing one finger must leave the other channels alone. Resize is coalesced once. Preserve the single-tap map and accessible alternatives.
- `src/sim/clock.js` reuses pose buffers and retains fractional phase when catch-up caps. `src/view/camera.js` integrates changing targets over irregular samples, reframes on rotation and avoids false braking impulses on sector resets. Avoid retaining borrowed pose buffers. Keep the fixed 120 Hz simulation authoritative. See `tests/motion.test.mjs` and `tests/thumb-deck.test.mjs`.
- `src/view/frame-budget.js` samples actual elapsed time in roughly 800 ms windows with a minimum count, longer recovery, faster heavy-load response and a touch Compat floor of 0.84. `src/main.js` resets samples at interruptions, limits telemetry updates and handles menu return. Real-device tuning is open.
- `src/sky.js` requests single-channel R8 weather and city masks. Only red is read. The city bitmap requests 4096×2048 on touch with a normal image-loader fallback. `src/view/planets.js` keeps the scalar sky lattice in red, packs periodic slope data into the other channels, filters fine detail, links cloud movement to a curved sun-shadow projection, and revises all eight flyby bodies. The volume adds about 878 KiB with mipmaps. No added draw pass. Verify memory and orientation on actual browsers.
- `handoff/probe.mjs` adds `--phone` and records shader program counts, peak draws, stalls and **30 frames after each exit** with `--transit`. The previous measurement ended too soon to see a post-exit stall.

## Finish in this order

### 1. Reproduce the problems before changing the picture

Run one browser workload at a time. Use a separate browser profile for every timing run. Keep captures and recordings separate from benchmarks. For the incoming main baseline use `git show 3633554:Arclight.html > review/neon.html` in a POSIX shell, or use a clean worktree to avoid redirect encoding changes. Record actual renderer, GPU, browser, viewport, DPR, tier, pack ID and cold/warm behavior. A cloud SwiftShader run can confirm functionality and shader validity. It cannot settle phone thermals or UHD 620 pacing.

~~~sh
mkdir -p review
node handoff/probe.mjs Arclight.html 844 390 --transit --phone > review/phone.json
node handoff/probe.mjs Arclight.html 1366 768 --transit > review/desktop.json
node handoff/probe.mjs Arclight.html 1920 1080 --transit > review/large.json
node tools/check-thumb-flight.mjs Arclight.html
node tools/check-horizon.mjs candidatePhone phone Arclight.html
node tools/check-horizon.mjs candidatePC desktop Arclight.html
node tools/record-orbit.mjs Arclight.html
~~~

Use installed Chrome or a supported Playwright channel via `CHROME_CHANNEL`. The recorder writes `review/orbit.webm` with the real game mix from staged poses. It excludes the HTML HUD. Capture separate UI footage with actual simultaneous touch events. Inspect turns, the audio onset, controller release, fast collection, gate entry/exit, arrival and normal flight, including a 10-minute hardware soak if available.

### 2. Make navigation calm, including the first touch

- **Reproduce the station label crossing the radar during a left turn.** See [the turn](../guide/thumbs.webp) and [the neighboring frame](orbit/radar.webp). The projected station marker in `src/hud.js` clamps only its right edge. Keep the physical bearing accurate. Place the label to either side or collapse to a tappable marker if neither side is safe. Cache safe rectangles on resize/layout change. Protect the scanner, reticle, flight readouts, Echo/waypoint UI, station action, notches and 44 px thumb controls. Extend `tools/check-thumb-flight.mjs` with a deterministic moving-marker overlap case, including short landscape. The current passing checks miss it.
- Trace first-input and tour-return stalls in a performance recording. Compare a silent run, an already-unlocked audio run and cold activation. Inspect `wake()`, `FlightAudio.setEnabled/build`, voice decoding, DOM visibility, cockpit/GPU uploads and buffer reallocations. These are hypotheses. Correlate long tasks and frame IDs before changing audio. Preserve gesture unlock, stereo and mute.
- The original tour reached **47 draws** on the Umbra handover. Six Nacre face draws, ten asteroid batches, distant boulders, station, exchange, traffic and transit overlap. Confirm on the current build. Inspect visibility and projected size before submitting distant detail. Protect the six terrain faces and welded LOD contract, 2-mesh exchange and 5-mesh gate. Aim for ≤45 in default chase and explain any other peak with its scene. Keep program count stable in transit.
- Compare scale changes with late frames. Test long overload, isolated spikes, 90/120 Hz refresh, cooldown, recovery, disabled autoscaling and rotation. Add deterministic tests for those cases. Check mobile Safari/Chrome R8 upload, poles and flipped city lights by the same recognizable coastline at night. Measure actual texture dimensions and upload spikes. Check touch cancellation, pinch-to-map, Boost/Brake while steering, changing ships, pause, app background, Rim observation and liftoff on a real phone when available.

### 3. Give the worlds believable depth

Inspect [the paired frames](orbit/README.md) at matched camera, heading, time, tier and drawing-buffer size. The existing shots have adaptive scaling, so use fixed resolution for fine comparisons. Test Compat first, then Balanced and Ultra. Extend the horizon tool to sample high orbit, 3 km, 1.18× floor, grazing and straight-down views, the night terminator, poles and seams. A moving flight must resolve more anchored detail on descent without boiling, stretching or popping.

- **Kepler** still has long smeared cloud streaks close to the limb. Check projected footprint, longitude seam and matching shadow wind. Keep the coast crisp, clouds separated and warm lights correctly registered at night.
- **Vesper** has radial streaks around the cyclone. Follow the storm warp and derivatives through the band lookup. Preserve band direction away from its core and test the ring shadow and gap at oblique angles.
- **Umbra** lost stippling but scarps remain too soft. Recover legible, stable shelf light and canyon occlusion at grazing angles. Keep dust low contrast. Check the ice and volcanic companions for repeated texture scale and false highlights.
- The closest body's direction and color should drive the reflection as the ship skims a moon. Audit `src/scene.js` passing the primary world into `ship.update` and `src/ship.js`'s existing disc. Blend by apparent size and distance without abrupt switching. In `atmosphere-fx.js` check that dust and haze increase naturally over the reachable altitude range. Use the existing passes. Preserve reduced motion, the far stellar reference and flight visibility. Do not add a global blur or force the HDR pipeline to solve local material issues.

### 4. Close on evidence

Stay inside the repository. Never touch `reference/Arclight.html`, `evidence/*.json` or old archives. Protect the simulation/view boundary, shared camera, original asset calibration and deterministic saves. Use guarded GLSL, no new hot-loop allocations or layout reads. No credentials belong in a prompt, log or commit. Blender/Modal is useful for asset geometry only when a measured issue calls for it. Runtime flight defects require runtime proof.

After changes run the following, repair failures and re-run affected tests. Keep both generated releases tracked, including removed hashes.

~~~sh
npm run verify:ref
npm test
npm run build
npm run build:modular
npm run verify:bundles
npm run qualify
npm run verify:bundles
node tools/check-thumb-flight.mjs Arclight.html
node tools/check-portal-transit.mjs Arclight.html
git diff --check
~~~

Repeat both hardware probes and the phone profile on the final hash. Record p50/p95/p99, maximum, counts over 34/50 ms, draw/triangle peaks, scale changes, boot, WebGL warnings, HTTP attempts offline and per-exit timing. Compare the same routes with a warm and cold start. Verify modular service worker update and offline restart. Update guide screenshots, dated worklog and branch head. Submit the tested branch for review with GitHub CI, exact remaining hardware gaps and a short video with audio. Keep Cloudflare unchanged pending owner approval. Do not claim real-device parity from emulation.
