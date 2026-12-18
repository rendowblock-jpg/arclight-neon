# ARCLIGHT — SUPER PROMPT HANDOFF TO CODEX / ASTRA (NEXT ENGINEERING WAVE)

- **Date:** 2026-12-18
- **Baseline Commit on `main`:** `d097f7f8d4a34b9fadf38959d37d4a4f8fbf547e` (PR #8 squash-merged, CI Run #57 `success`, 157/157 tests passing, modular build `arclight-neon-6d0c4b1cc8df`, standalone `Arclight.html` 15.41 MB)
- **Previous Checkpoint:** `worklog/2026-12-18-phone-clarity-and-blender-polish.md`
- **Start Rule:** Pull latest `main` (`git pull origin main`) and inspect real source files on disk before designing changes.

## 1. What Neon Delivered on `main` (`d097f7f`)
- **Phone clarity & stability baseline:** WebGL2 float FBO extension guard (`src/view/postfx.js`), single-pass FXAA-lite when MSAA is absent, compact-touch pixel budget raised (`850k -> 1.15M` in `src/view/orbit.js`), calmer mobile adaptive scaling + `1200ms` grace window + rAF-coalesced resize (`src/main.js`), exact fractional-DPR HUD canvas transforms (`src/hud.js`), `8x` sky anisotropy (`src/sky.js`), physical-height dust/streaks (`src/view/atmosphere-fx.js`), box-free touch HUD contrast (`src/ui.css`).
- **Umbra & Vesper arrival pre-warm:** `lighting.warmUp()` (`src/view/lighting.js`) + `16x16` offscreen GPU buffer/texture upload warm-render pass behind boot barrier (`src/scene.js`). Reduced headless SwiftShader Umbra arrival first-draw from `107.9 ms` -> `22.2 ms` (`2.9 ms` steady) with `0` mid-flight shader compiles (`115` programs flat). **Needs real Intel UHD 620 hardware re-probe to close the old `133.3 ms` item.**
- **Modal Blender 4.2.3 LTS asset & planet pass:** Forged `assets/models/solar-exchange.glb` (strictly 2 meshes: `Hull_Static` + `Rotor_Habitat`, PBR + selective beacon/window emission, `37-42` total draw calls), 5-tap organic Kepler `!uDetail` coastline filter, deeper Umbra relief, and sculpted companion worlds (`Iole`, `Lyra`, `Oros`).

## 2. Real Physical-Device Feedback From Owner (Primary Mission Brief)
The owner tested `main` (`d097f7f`) live on a **real physical phone** and on **PC**. Phone is noticeably better than before, **but three core gaps remain** and define this entire wave:

1. **Phone Experience Is Still Far Below PC (Graphics + Stuttery/Glitchy Space Navigation):**
   - Graphics on phone still look visibly lower-tier compared to PC.
   - Navigating space on phone feels **stuttery / jittery / glitchy** rather than silky 60 fps.
2. **Phone Touch Controls Feel Weird — Cannot Build Muscle Memory:**
   - The current touch pads (`src/platform/touch.js`, `src/platform/input.js`, `src/ui.css`) do not feel natural, predictable, or repeatable under real thumbs. Players cannot develop reliable flight muscle memory.
3. **Close-Approach Planetary Realism Is Unrealistic on BOTH Phone & PC:**
   - As you fly closer to the major planets (**Kepler, Vesper, Umbra**) — and moons/companions — the surface looks flat, stretched, and artificial rather than high-grade.
   - Goal: true **living-world planetary presence** on approach — believable terrain & geological detail emerging beneath you as altitude drops, dynamic layered weather & moving clouds with shadows/parallax, thickening atmospheric haze & aerial perspective, and rich planetary life/light (oceans/glint, biomes, canyons, storms, night-side lights) on **both PC and phone**.

## 3. Architectural Compute Constraint (Keep Front & Center)
Arclight runs **99% on the player's device GPU/CPU/VRAM** (Cloudflare Edge / Cloud Run only serves static assets). Therefore:
- Every mobile smoothness gain must come from **client GPU/CPU/VRAM discipline**: draw calls `<= 45`, zero mid-flight shader compiles, lean mobile VRAM footprint, clean fixed-timestep-to-render interpolation, and smart mobile-tier shader budgets.
- Large uncompressed textures (`clouds.webp` 3.47 MB, `lights.webp` 1.36 MB, and 3x 2K planet JPEGs) expand heavily in mobile GPU memory and drive mobile thermal throttling/GC/stutter — treat mobile VRAM & progressive texture management as first-class performance engineering.

## 4. Prioritized Engineering Work Order

### Priority 1 — Close-Approach Planetary Realism & Living Atmosphere (Phone + PC)
Inspect `src/view/planets.js`, `src/view/atmosphere-fx.js`, `src/view/lighting.js`, and `src/scene.js`:
- **Altitude-driven multi-scale terrain microstructure (eliminate stretched close-up texels):**
  - As camera distance approaches orbital floor, smoothly layer high-frequency procedural 3D geological relief (spherical-domain / tri-planar noise, zero UV seam artifacts, zero pole pinching) onto the macro planet maps:
    - **Kepler:** Ridged mountain chains & valley shadows, eroded coastlines with shallow turquoise bathymetry/reefs, animated dual-lobe specular ocean waves/glint, crisp biome color variation (forests, highland rock, desert basins, polar snow), and sharp clustered warm night-side city webs (not blurry yellow blobs).
    - **Vesper:** Deep multi-band turbulent atmospheric eddies, sheared storm ovals, backlit ring-shadow projection onto cloud tops, and warm Mie scatter through golden haze.
    - **Umbra:** Sharp terraced iron canyons, basalt mesa cliffs, wind-carved dune ridges, crater rims, and drifting low-altitude crimson dust storms.
    - **Moons & Companions (`Tide`, `Rime`, `Iole`, `Lyra`, `Oros`):** Match close-approach relief crispness so no body falls apart on flyby.
- **Living weather, cloud parallax & terrain shadows:**
  - Upgrade Kepler's elevated cloud deck (`Planet_Kepler_Clouds`) and sector weather layers with dual-velocity wind shear, wispy cumulus/cirrus breakups, backlit sun-edge silver lining, and **real sun-offset cloud shadows projected onto the land/ocean below**.
  - Sync `src/view/atmosphere-fx.js` with planetary altitude so descending near a planet smoothly thickens **aerial perspective**, horizon glow, high-altitude cloud wisps streaming past the hull, and planetshine bounce on the player ship.
- **Phone parity:** Do NOT strip planets down to a bare low-res sphere on capable phones. Design an efficient **Mobile Detail** shader path (ALU-smart 2-octave ridged relief + crisp cloud shadows + Rayleigh horizon) so phones look close to PC while holding steady frame times.

### Priority 2 — Eliminate Phone Stutter, Glitchy Navigation & Mobile Graphics Gap
Audit the full mobile frame pipeline (`src/scene.js`, `src/main.js`, `src/sim/clock.js`, `src/view/camera.js`, `src/view/postfx.js`, `src/view/orbit.js`, `src/view/pbr-textures.js`):
- **Root-cause stuttery / glitchy mobile navigation:**
  - Profile frame-time variance, `clock.advance()` sub-step interpolation, camera spring damping (`src/view/camera.js`), touch pointer event jitter (60/120 Hz touch sampling vs rAF render timing), and dynamic resolution step pops.
  - Eliminate any micro-teleport, camera snap, pointer-cancel glitch, or GC/upload hitch during turns, boost, and gate transitions.
- **Close the Phone vs. PC visual tier gap:**
  - Audit GPU/tier classification in `src/scene.js` and `src/view/postfx.js` so modern mobile GPUs (Apple GPU / Adreno / Mali) are NOT silently downgraded to bare `compat` (`uDetail = false`, zero bloom) when they can sustain a balanced crisp mobile tier at `60 fps`.
- **Mobile VRAM & load-time diet:**
  - Avoid decoding all sectors' heavy textures into mobile VRAM simultaneously if unneeded, or provide right-sized mipmapped/progressive uploads so phones stay cool and stutter-free without losing close-up sharpness.

### Priority 3 — Phone Touch Controls Overhaul (True Muscle-Memory Flight)
Audit `src/platform/touch.js`, `src/platform/input.js`, `src/flight.js`, and `src/ui.css`:
- Redesign touch controls so thumbs build effortless, consistent **muscle memory** within 10 seconds:
  - **Predictable thumb sticks:** Clean **floating-origin (or forgiving dynamic anchor) left steering stick** with calibrated deadzone (~8-10%) and smooth **exponential response curve** (`sign(x) * |x|^p` blending precision center control with full-deflection authority), plus clean pitch/yaw feel without accidental axis bleed.
  - **Intuitive right-hand throttle & roll:** Separate deliberate **cruise throttle** (persistent detent or smooth vertical slider holding speed without fighting your thumb) from **roll**, **Boost**, and **Brake** so navigating asteroid belts and gates feels calm, precise, and locked-in.
  - **Multi-touch bulletproofing:** Strict `pointerId` tracking (`setPointerCapture`), clean handling of `pointercancel`, edge swipes, palm touches, and orientation changes so a stick NEVER gets stuck or jumps when a second finger taps Boost/Echo/Camera.
  - **Tactile visual feedback & thumb ergonomics:** Crisp real-time puck deflection indicator, zero-clutter layout verified for both **portrait** (`390x844`) and **landscape** (`844x390`, `760x277`) with comfortable thumb reach and zero HUD overlap/truncation.

### Priority 4 — Hardware Verification & Closure
- Run the real **Intel UHD 620 hardware probe** (verifying `133.3 ms` Umbra arrival spike reduction on hardware) + desktop & mobile viewport profiles.
- Capture and visually inspect **close-approach planet screenshots** (Kepler low-orbit over coastline/clouds, Vesper rings/storm bands, Umbra canyons) on **both desktop and mobile** viewports, plus touch-control multi-pointer unit/integration tests.

## 5. Hard Invariants & Guardrails (Do Not Break)
- **Immutable files:** NEVER touch `reference/Arclight.html` or `evidence/*.json` (`npm run verify:ref` must pass).
- **Budgets:** Keep total draw calls `<= 45`; `createSolarExchange()` strictly **2 meshes** (`Hull_Static` + `Rotor_Habitat`); `createGate()` strictly **5 meshes**; zero CSS `backdrop-filter`.
- **Architecture:** Keep `src/sim/` and `src/world/` Node-clean at 120 Hz fixed timestep; preserve LF (`\n`) endings (`git diff --check`).
- **Builds & CI:** Every delivery must pass `npm run verify:ref`, `npm test`, `npm run build`, `npm run build:modular`, `npm run verify:bundles`, and green GitHub Actions CI.
- **Workflow & Approval:** Work on a clean feature branch and open a PR (or push verified checkpoints per repo convention). Do NOT deploy to Cloudflare production (`arclight.sahelflow.workers.dev`) without explicit owner approval.
- **Honest Reporting:** Always distinguish software-GL / emulated checks from real physical phone / Intel UHD 620 hardware measurements, and include a dated `worklog/` checkpoint with exact metrics, commit SHAs, and next-step notes for Neon.
