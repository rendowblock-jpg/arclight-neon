# 2026-12-18 — Low-Orbit Finish, HUD Calm Clearance & Close-Approach Realism (Neon)

Branch: `codex/neon-orbit-finish` (from Astra's `codex/low-orbit-flight` at `96a6a0e`, code checkpoint `17c0073`).

## What Changed

### 1. HUD Station Marker Clearance (`src/view/hud-layout.js`, `src/hud.js`, `src/ui.css`)
- Added pure, Node-testable `placeStationMarker()` layout solver keeping the emerald station glyph locked to the exact projected world bearing while flipping text side (`.side-left`) with 14 px hysteresis, compacting to an accessible icon-only target (`.compact` with `aria-label`) in narrow corridors, or hiding cleanly when the bearing passes directly behind `#scanner` or touch controls.
- Safe-zone rectangles and marker metrics are cached on `resize()` and overlay visibility state changes (zero per-frame layout reads).
- Added unit tests (`tests/hud-layout.test.mjs`) and extended `tools/check-thumb-flight.mjs` with a wide-angle Meridian Station arc overlap check at `760x277` and `844x390`.

### 2. Umbra Handover Draw-Call Peak (`src/view/nacre-mesh.js`)
- Distance-culled sub-pixel Nacre near-surface boulder clutter (`nacre_boulders`) outside `1750/1950 m` AGL hysteresis and culled `nacre_surface_structures` / `nacre_surface_beacons` while Nacre is in its orbital LOD (`> 6400/7200 m` from center; beacons remain visible whenever Echo or surface guides are active), with `frustumCulled = true`.
- Preserves all 6 welded Nacre terrain faces, 2-mesh Solar Exchange, and 5-mesh Jump Gates.
- Measured live across 431 frames of Vesper → Umbra gate transit handover: **peak draw calls reduced from 47 → 44** (`<= 45` invariant green); Umbra spawn reduced `42 → 39`.

### 3. Frame-Stall Hardening & Adaptive Budget Coverage (`src/main.js`, `src/audio.js`, `src/view/frame-budget.js`)
- `stopTour()` now resets the camera rig on voyage restore and holds adaptive scaling for `1200 ms`.
- Non-tour arrival `checkpointSave('arrival')` is deferred `180 ms` off the warp-exit settle frame.
- `onResize` holds adaptive scaling immediately on the resize event (as well as inside the coalesced `resizeRaf`) so orientation/resize-adjacent frames never trigger false downscales.
- First-gesture `FlightAudio.build()` now uses a 2 s deterministic xorshift32 noise loop (< 1 ms) and defers non-urgent `online` MP3 clip preload `60 ms` off the first-touch flight frame while keeping `AudioContext` resume synchronous inside the gesture.
- Added `tests/frame-budget.test.mjs` covering isolated spikes, sustained overload + cooldown + clarity floors, 90/120 Hz recovery, rotation hold, and non-finite input guards.

### 4. Close-Approach Planetary Realism & Ship-World Coupling (`src/view/planets.js`, `src/scene.js`, `src/ship.js`, `src/view/atmosphere-fx.js`)
- **Vesper:** Replaced axis-aligned `q.yz` cyclone warp with true unit-sphere Rodrigues rotation around the storm axis so zonal jet bands stay coherent outside the eye without radial spoke shearing; tapered equirectangular `gasStreak` and `jetShear` near the poles.
- **Kepler:** Attenuated high-frequency 2D equirectangular cloud `wisps`/`curls` at grazing limb `ndv` and high latitude so isotropic 3D bills keep cumulus breakup crisp to the horizon; masked nocturnal city lights cleanly off ocean pixels and visually verified mobile `createImageBitmap` 4K coast registration.
- **Umbra:** Added `fwidth`-guarded terraced mesa scarps, deeper dark iron-basalt canyon occlusion, sunlit grazing shelf rims, and reduced low-orbit dust-veil washout.
- **Rime & Companions (Iole, Lyra, Oros):** Added `fwidth` anti-aliasing on fissures/mineral veins, limb frost specular rolloff, and polar weather taper.
- **Hull & Canopy Reflection:** Replaced hardcoded primary-planet reflection in `src/scene.js` with `computeShipBodyReflection()` (solid-angle × near-surface proximity weighting across planets, moons, companions, and Nacre) so skimming any moon or companion shifts hull bounce smoothly with zero snapping.
- **Low-Orbit Atmosphere Haze:** Added `computeReachableAtmoHaze()` in `src/view/atmosphere-fx.js` so atmospheric dust/haze ramps smoothly over each world's reachable low-orbit altitude band (including Vesper's 1400 m floor) while staying `0` in deep space and on airless moons.
- Added `tests/planet-coupling.test.mjs`.

## Verification Summary (Honest Environment Separation)

- **Node tests & bundle invariants (local repo):**
  - `npm run verify:ref`: PASS (classic reference SHA-256 untouched)
  - `npm test`: **181 / 181 PASS** (+12 new tests over 169 baseline)
  - `npm run build && npm run build:modular && npm run verify:bundles`: PASS
  - Zero CSS `backdrop-filter`, Solar Exchange = 2 meshes, Jump Gate = 5 meshes.
- **Headless Chromium SwiftShader verification (`760x277` DPR 2 mobile touch):**
  - Station marker wide-angle sweep across `#scanner` and right-side controls: **0 overlaps** across `fullRight`, `fullLeft`, and `hidden` states.
  - Real two-hand touch steer + throttle latch: PASS.
  - Live Vesper → Umbra gate transit handover (431 frames): **peak 44 draw calls** (`<= 45`).
  - Matched fixed-resolution visual captures verified for Kepler (day limb + night cities coastline), Vesper (northern cyclone + oblique rings), Umbra (low-orbit scarps), Rime (limb fissures), and Iole (copper hull bounce).
- **Still requires physical hardware verification (not claimed from SwiftShader):**
  - Real phone touch/thermal/120 Hz pacing under sustained play.
  - Real Intel UHD 620 desktop hardware re-probe (`probe:1366` / `probe:1080`).
  - `main` branch and Cloudflare production remain untouched pending owner review and explicit go-ahead.
