# 2026-12-15 — AAA Visual Polish, Mesh Accuracy, Offline Rebuild & CI

## Summary
Completed a full engineering & art-direction pass after auditing the full Codex (`GPT-6.3 Astra ultra`) and Antigravity (`Gemini 4 Neon XHigh`) chat archives and all 186 exported review screenshots.

## Key Upgrades
- **Low-Orbit Planetary Shaders (`src/view/planets.js`, `src/sky.js`):**
  - Replaced linear value noise with quintic C2-smooth 3D lattice interpolation (`f*f*f*(f*(f*6-15)+10)`), eliminating blocky linear creases under `dFdx`/`dFdy` normal perturbation.
  - Kept 2-octave `fbm3`/`ridged3` active even on Compatibility tier (`!uDetail`) so UHD 620 never collapses to 1-octave blocks.
  - Added dual-octave fractal UV domain-warping on Kepler and Umbra at low orbit to dissolve 2K texel squares into organic coastlines and canyons.
  - Refined nocturnal city clusters (`organicCityClusters`) into crisp metropolitan cores, highway filaments, and pinpoint street-light grids; tuned JWST Milky Way nebula contrast in `src/sky.js`.
- **Stations, Traffic, Jump Gate & Cockpit (`src/view/stations.js`, `src/gate.js`, `src/cockpit.js`):**
  - Tapered holographic docking chevrons into soft laser cores + translucent halos; upgraded Meridian approach rails to octagonal sensor pylons, chamfered bay cowls, dorsal dishes, and hangar fairings.
  - Replaced the 8-box courier/tender traffic ship with a multi-part sculpted industrial spacecraft (tapered octagonal nose, armored dorsal spine, twin clamped cargo pods, shrouded nacelles, swept winglets) inside the same single `InstancedMesh` draw call.
  - Wired Nano Banana `stationHull` PBR maps into `src/gate.js` and `shipSkin` PBR maps into `src/cockpit.js`.
- **Nacre Terrain Accuracy, Lighting & Outpost Detail (`src/view/nacre-mesh.js`):**
  - Added 3x3 curvature/relief adaptive leaf subdivision to `collectFaceLeaves()`, cutting global off-pad mesh-to-physics error from `13.26 m` down to `7.03 m`, dropping triangles `> 5 m` from `288` to `10`, and eliminating all triangles `> 8 m` (`0`), while keeping Nacre at exactly `6` static draw calls and landing pads `< 0.15 m`.
  - Replaced hard vertex `biomeId` circle around Rim Observatory with a noise-broken radial apron; tuned grazing lunar sunlight azimuth so Rim Observatory receives raking sunlight while Shadow Basin stays in dark canyon night; softened sunlit regolith micro-pit contrast.
  - Upgraded `addGeodesicDome()` with recessed dual-pane observatory viewports, vertical mullions, overhead brow louvers, exterior buttresses, and stepped crown cupola with whip antennas.
- **Asteroids, HUD & Render Pacing (`src/field.js`, `src/hud.js`, `src/scene.js`, `src/main.js`):**
  - Deepened asteroid crevice AO and tightened sunlit terminator contrast + dark-space bounce floor.
  - Auto-decluttered `waypointMarker` inside `140 m` (or when landed/docked) so it never occludes `Arclight 07`.
  - Added software-WebGL (`SwiftShader`/`llvmpipe`) `gl.fenceSync` loop pacing strictly when `isSoftwareGl === true`, leaving real GPUs on 100% native `requestAnimationFrame`.

## Verification
- **Unit & Integration Tests (`npm test`):** `96 / 96` pass (including new `tests/aaa-polish.test.mjs`).
- **Classic Reference Integrity (`node handoff/verify.mjs --reference-only`):** Verified immutable (`sha256=16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3`).
- **Offline Builds Rebuilt Fresh:**
  - `Arclight.html`: `11.73 MB` (`sha256=dd3acd3ed474fe2ca2158078eb263b9eb31cd16bf5f58630e81127de95eaaa2c`)
  - `dist/`: `arclight-neon-4aa49f672817` (`24 files + sw.js + pack-manifest.json`, including all 11 Nano Banana `.webp` PBR maps)
- **Headless Chromium Visual Audit (SwiftShader WebGL 2, `1366x768`):**
  - Verified Kepler Compat opening, Kepler Low-Orbit Balanced, Hero Asteroid close-up, Meridian & sculpted courier close-up, Vesper Jump Gate close-up, Pilot Cockpit view + MFDs, Nacre Rim Observatory surface close-up, Vesper 3D ring plane, and Balanced-tier cold reload (`1366x768` drawing buffer + `1366x768` PostFX sceneRT, `31-35` draw calls, `0` console/WebGL errors).
- **Not verified in container (requires physical hardware):** Live 60 FPS timing on Intel UHD 620 hardware, discrete GPU Ultra MSAA/bloom framerate, physical touch phone, and hardware gamepad.
