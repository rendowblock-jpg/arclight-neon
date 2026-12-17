# ARCLIGHT · Cloud Agent -> Astra 6.3 Return Super Report

**[Current assignment · Two-thumb flight and gate transit](../handoff/NEON-FLIGHT-2026-12-17.md)** · [Startup and verification](../START-HERE.md) · [Measured baseline](../worklog/2026-12-17-flight-review.md)

> Historical document. The current assignment supersedes the original kickoff instructions and priority order below.

> **Date:** 2026-12-17
> **From:** Cloud Coding Agent (OctoFusion Studio Workbench)
> **To:** Operator + Local Lead Engineer (**Astra 6.3**)
> **Repository:** `rendowblock-jpg/arclight-neon`
> **Target Branch:** `main` (merged from PR #7 `agent/p1-draw-calls-and-postfx`)
> **Status:** **Priority 1 COMPLETE + Owner Visual & Flight-Feel Polish COMPLETE — Ready for Local `git pull origin main`, Intel UHD 620 Hardware Probe & Priority 2 Kickoff**
> **Live Production (`arclight.sahelflow.workers.dev`):** **UNTOUCHED** (intentionally held until local Intel UHD 620 hardware qualification + explicit owner deploy authorization).

---

## 0. Fast-Start Local Pull & Verification Sequence (PowerShell 5.1)

Run these commands immediately after pulling `main` on the local Intel UHD 620 machine:

```powershell
git checkout main; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git pull --ff-only origin main; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm ci; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run verify:ref; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run verify:bundles; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node handoff/probe.mjs Arclight.html 1366 768; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node tools/fleet/check.mjs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run qualify; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
```

**What to verify first on local Intel UHD 620 hardware:**
1. Compare `node handoff/probe.mjs Arclight.html 1366 768` against the pre-P1 baseline in `worklog/2026-12-17-fleet-probe.json` (`calls: 65–69`, `58.14 FPS`, `max: 233.2 ms`, `over34: 7`, `over50: 3`). Expect Compat draw calls at **39–40** and the mid-flight `233 ms` shader-compile spike eliminated on D3D11 ANGLE.
2. Open `Arclight.html` (or `node tools/serve.mjs`) and spot-check the two owner-reported flight-feel upgrades:
   - **Spearhead 03** (`F2` -> `03`) holding/releasing **Space** (Retro Brake): verify permanently seated dark titanium-graphite nacelle cowls gliding and pivoting open cleanly with zero pop-in/out and zero beige boxes.
   - **Vesper Drift** open-space flight at `140–250 m/s` away from the star/planet (and facing the star in **Umbra Expanse**): verify zero frozen horizontal horizon line and clear 3-shell 3D space-dust/star parallax + subtle cruise micro-streaks.
3. Once local UHD 620 `probe.mjs` + `npm run qualify` confirm real hardware pacing, proceed directly to **Priority 2** (Section 5 below).

---

## 1. Executive Delta — What Landed on `main`

All work in **PR #7** (`agent/p1-draw-calls-and-postfx`) built cleanly on top of Astra's `main@6cfebe9959b95cb6cfa6212eddd925c4aa8e5ef8`:

| Commit | Scope | Key Outcome | CI Status |
|---|---|---|---|
| `b7c60cb` | **Priority 1 Core** (Draw-call batching, boot shader barrier, 18 ms adaptive PostFX) | Compat draw calls `65–75 -> 38–42`; zero uncompiled mid-flight instanced/mesh shaders; `18 ms` Balanced/Ultra iGPU adaptive threshold; `141/141` tests | Run #46 (`push`), #47 (`pull_request`) **SUCCESS** |
| `d6d042d` | **Owner Visual & Flight-Feel Polish** (Flush aerospace thrust-reversers + 3D deep-space parallax & horizon crease removal) | Eliminated abrupt beige-box brake pop-in/out (`airbrakes.visible = true` flush titanium cowls); eliminated 180° frozen solar horizon crease; added 3-shell 3D space dust & velocity streaks (+0 draw calls); `142/142` tests | Run #48 (`push`), #49 (`pull_request`) **SUCCESS** |
| *(docs commit + merge)* | **Astra 6.3 Return Super Report & Living Docs Sync** | Added `handoff/ASTRA-RETURN-SUPER-REPORT.md` and `worklog/2026-12-17-p1-cloud-delivery.md`; updated `handoff/CLOUD-SUPER-HANDOFF.md` and `README.md`; merged PR #7 to `main` | Verified green on PR #7 and `main` |

### Live Compat Draw-Call Matrix (Verified Across All 6 Airframes @ `1366x768`)

| Airframe | Pre-P1 Baseline (`main@6cfebe9`) | P1 Core (`b7c60cb`) | **Final Merged (`d6d042d`)** | Net Delta vs Baseline | Target (`<= 45`) | Triangles |
|---|---:|---:|---:|---:|---:|---:|
| **07 Valkyrie** | 65 | 38 | **39** | **-26 (-40.0%)** | **PASS (-6 headroom)** | 181,001 |
| **04 Phantom** | 65 | 38 | **39** | **-26 (-40.0%)** | **PASS (-6 headroom)** | 181,001 |
| **03 Spearhead** | 65 | 38 | **40** | **-25 (-38.5%)** | **PASS (-5 headroom)** | 183,033 |
| **09 Vanguard** | 69 | 39 | **40** | **-29 (-42.0%)** | **PASS (-5 headroom)** | 183,033 |
| **12 Reclaimer** | 69 | 39 | **40** | **-29 (-42.0%)** | **PASS (-5 headroom)** | 183,033 |
| **Legacy Mk-IV (`classic`)** | 75 | 42 | **40** | **-35 (-46.7%)** | **PASS (-5 headroom)** | 183,033 |

*Design Note:* The intentional `+1` draw call between `b7c60cb` (`38–39`) and `d6d042d` (`39–40`) keeps the thrust-reverser nacelle cowls permanently seated in the scene graph (`airbrakes.visible = true`) so they never pop into or vanish out of existence when braking. All 6 ships remain **5–6 draw calls below** the `<= 45` Compat budget ceiling.

---

## 2. Deep Technical Breakdown (File-by-File Architecture)

### 2.1 Lossless Draw-Call Batching (Zero Visual Degradation)
1. **`src/view/mesh-batch.js`** *(NEW — 262 lines)*
   - Implements `collapseProtoByMaterialBucket(root, options)` and `createLosslessPbrBucketMaterial()`.
   - Merges untextured static PBR + emissive primitives into a single `MeshStandardMaterial` draw call by baking per-vertex `color` (linear baseColor), `aPbr` (`vec2(roughness, metalness)`), and HDR `aEmissive` (`vec3`) attributes injected via `onBeforeCompile`.
   - **Safety boundary:** Strictly skips meshes carrying UV-mapped textures (`map`, `normalMap`, `roughnessMap`, `emissiveMap`), `Upgrade_*` toggle nodes, transparent canopies, and articulated parts.
   - Follows Intel UHD 620 / D3D11 ANGLE rules (`safePow`, guarded normalizations, standard `#include <tonemapping_fragment>` / `#include <colorspace_fragment>`).

2. **`src/view/gcoin-beacons.js`** *(-14 draw calls)*
   - Batches Orbital Vault Spires (**8 -> 2 calls**, preserving textured `GCoinQuantumCircuit` layer) and G Coin Medallions (**5 -> 2 calls**) via `collapseProtoByMaterialBucket()`.
   - Consolidates all per-beacon additive `halo` and `outerHalo` planes into a single frustum-culled additive `THREE.InstancedMesh` halo pool (**6 -> 1 call**).

3. **`src/gate.js`** *(-2 draw calls per jump gate)*
   - Merges `lamps + chase` rings into 1 opaque `ShaderMaterial` using GPU Z-rotation via `aGroup` (preserving `polygonOffsetUnits: -2`).
   - Merges `corona + flares` into 1 additive `ShaderMaterial` (**7 -> 5 calls/gate**).

4. **`src/view/stations.js`** *(-2 to -3 draw calls per sector)*
   - Injects GPU vertex spin (`aSpinSlot` + `uSpinAngles`) inside `makeHullMaterial` while evaluating triplanar panel coordinates in unrotated local space so seams/greebles never swim.
   - Folds Meridian's counter-rotating habitation rings, Spindle's centrifuge drum, and Cairn's rotating radar dish directly into each station's single `hullMesh`.
   - Culls sub-pixel maintenance drones beyond `2800 m`.

5. **`src/field.js`** *(-2 draw calls)*
   - Unifies far-horizon LOD 0 specks (`>195x` radius) into 1 shared batch across all 3 rock archetypes while keeping all 3 distinct archetypes, basalt albedo calibration (`0.0840`), Scharr cavity mean (`0.7155`), and bit-exact dyadic CLOD geomorphing (`180 / 720 / 2880 / 11520` tris) across LOD 1..3 intact.

6. **`src/ship.js`** *(-1 call on 07/03/04, -4 on 09/12, -10+ on Legacy Mk-IV)*
   - Merges `Glow + Burn` into 1 unlit `ShaderMaterial` (`aBurn`).
   - Merges Vanguard (`09`) and Reclaimer (`12`) 4 articulated harvester jaws into 1 GPU-pivoted `MeshStandardMaterial` (`aJawPivot` + `uJawAngle`).
   - Collapses Legacy Mk-IV's static untextured hull primitives while keeping `Upgrade_*` nodes, textured livery decks, and animated cyan thruster grids untouched.

### 2.2 Boot Shader Barrier & Mid-Flight Stall Elimination
- **`src/scene.js`**:
  - Boot shader warm-up walks the scene inside `try { ... } finally { ... }`: temporarily forces hidden meshes visible, disables `frustumCulled`, and lifts `isInstancedMesh && count === 0` batches (`spires`, `medallions`, `haloPool`, asteroid LODs, `trafficPool`, `iceInst`) to `count = 1` during `renderer.compileAsync` (with synchronous `renderer.compile` fallback), restoring exact visibility, culling, and counts before frame 1.
  - `mountCraft()` pre-compiles newly equipped fleet airframes once on Hangar swap so first deployment never hitches mid-flight.
  - Passes `camera.position` as the 5th argument to `sky(sector, time, canvas.height, sector === NACRE_SECTOR_INDEX, camera.position)`.
- **`src/view/postfx.js` & `src/main.js`**:
  - Added `postfx.warmUp()` to pre-compile all 4 PostFX fullscreen quad passes once on Balanced/Ultra activation.
  - Added pure testable helper `computeAdaptiveLateThresholdMs(tier, gpuClass)` tightening late-frame adaptive resolution down-regulation to **`18 ms`** (`750 ms` hold) on Balanced/Ultra integrated GPUs while keeping Compat at `22 ms` / `0.72` resolution floor and preserving the quarter-res Dual-Kawase bloom chain (`1/4 -> 1/8 -> 1/16`).

### 2.3 Thrust-Reverser Brake Mechanism Re-Engineering (`src/ship.js`)
- **Defect Reported by Owner (3 screenshots on Spearhead 03):**
  - Previously, `airbrakes.visible = brakeOpen > 0.004` popped oversized tan/beige rectangular slabs (`silver`/`chalk`/`gold`, width `2.52`, thickness `0.12`) abruptly over the nacelles on Spacebar press and vanished them on release.
- **Engineering Fix:**
  - Removed the binary visibility toggle: thrust reversers are **permanently mounted** (`mesh.visible = true` in `buildAirbrakes()` and `airbrakes.visible = true` in `update()`).
  - Replaced tan slabs with chamfered dark aerospace titanium-graphite nacelle cowls (`gunmetal 0x3b434f`, `titanium 0x56606e`, `darkSteel 0x262c35`, `chromeRod 0x9aa6b5`, `metalness: 0.74`, `roughness: 0.30`) accented with a subtle craft-matched livery edge trim derived from `craft.tint` blended into dark slate.
  - Tuned cowl geometry (`width 2.04`, `thickness 0.068`, stowed `z = 4.96`) so cowls sit flush as integrated engine shrouds when stowed, with hydraulic actuator rods and glowing reverse-vent liners recessed inside the nacelle cavity at `uAirbrake === 0`.
  - Smoothed asymmetric hydraulic damping (`deployRate = 4.4`, `stowRate = 3.2`) and two-stage actuation curves (Stage 1 aft linear slide `slideT: 0..0.52`, Stage 2 outward clamshell pivot `swingT: 0.24..1.0`).
  - Preserved `mat.customProgramCacheKey = () => 'arclight-airbrake-v3'` and `REVERSER_PLUMES` invariants required by `tests/aaa-polish.test.mjs`.

### 2.4 Deep-Space Horizon Fix & 3-Shell 3D Volumetric Parallax (`src/sky.js`, `src/view/atmosphere-fx.js`, `src/scene.js`)
- **Defect Reported by Owner (Screenshot 4 — Vesper Drift heading 129°, 144 m/s):**
  - The old solar anamorphic streak `exp(-abs(dx.y) * 1020.0) * exp(-d * 2.8)` stretched across the full 180° hemisphere, painting a frozen straight horizontal line across dark open space.
  - Neither `SKY_FRAGMENT_SHADER` nor `STARS_VERTEX_SHADER` responded to camera translation, and `dustPoints` (760 faint dots in one 180 m box) was nearly invisible at `144 m/s`, making open space look like a flat static image.
- **Engineering Fix (+0 extra draw calls):**
  - **`src/sky.js`**:
    - Tightened solar anamorphic flare strictly to the solar disc (`float sunCone = smoothstep(0.96, 0.999, sunDot);`, `exp(-d * 24.0)` / `exp(-d * 22.0)`, gains `0.22` / `0.12`). Eliminates both the 180° dark-space horizon crease and the stiff horizontal ruler bar near stars in Vesper & Umbra.
    - Added `uniform vec3 uCamPos;` to `SKY_FRAGMENT_SHADER` and `STARS_VERTEX_SHADER` (wired via optional 5th param on `updateSky(..., camPos = null)` for backwards compatibility).
    - Added camera-parallax foreground volumetric nebula veil (`camShift = uCamPos * 2.6e-5`, `rNear`, `grNear`, `cosmicFilament`) plus subtle translational parallax on nearer foreground stars (`light.z > 0.60`).
    - Preserved `smoothstep(-0.18, 0.18, gr.z)` dual-hemisphere seam blend required by `tests/aaa-polish.test.mjs`.
  - **`src/view/atmosphere-fx.js`**:
    - Upgraded the single existing `dustPoints` draw call (`760 -> 1500` GPU-wrapped particles, **+0 draw calls**) into **3 interleaved 3D parallax shells**:
      - **Tier 0** (`aSeed.x < 0.42`): near-field `92 m` speed motes
      - **Tier 1** (`0.42 <= aSeed.x < 0.78`): mid-range `240 m` volumetric sector dust
      - **Tier 2** (`aSeed.x >= 0.78`): far `780 m` 3D foreground parallax stars
    - Added zero-allocation uniforms `uVel`, `uCamRight`, `uCamUp` and screen-space velocity projection (`vStreakDir`, `vStreakAmt`) producing clean anisotropic micro-streaks starting smoothly from `18–125 m/s` cruise speeds (zeroed cleanly when `reducedMotion === true`).

---

## 3. Verified Artifacts, Tests & CI Ledger

| Check | Result | Exact Evidence / Hash |
|---|---|---|
| `npm run verify:ref` | **PASS** | `reference/Arclight.html` SHA-256 `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3` (untouched) |
| `npm test` | **142 / 142 PASS** | 137 baseline + 5 new tests in `tests/p1-budget.test.mjs` (0 fail, 0 skipped) |
| `npm run build` | **PASS** | `Arclight.html` `15.05 MB`, `sha256=b75a01140f31f969a8e4438c7b0c011a09a0aa62a3fbb374e84ca1805a9a0c2d` |
| `npm run build:modular` | **PASS** | `dist/` pack `arclight-neon-780ea9004f89`, entry `dist/main-5ALNZYXO.js`, 48 files + `sw.js` + `pack-manifest.json` |
| `npm run verify:bundles` | **PASS** | Both standalone `Arclight.html` and modular `dist/` verified bit-for-bit against source |
| Playwright Live Visual Audit (Cloud SwiftShader) | **PASS (0 errors)** | All 6 ships (`07`, `04`, `09`, `12`, `classic`, `03`) verified at `1366x768` Compat (`39–40` calls); Spearhead 03 stowed/mid-brake/full-brake clips visually inspected; Vesper Drift `128°` cruise (`192 m/s`) & Umbra Expanse star-facing frames visually inspected; `0` console/page errors |
| GitHub Actions `Arclight CI` | **GREEN** | Runs #46, #47 (`b7c60cb`) and Runs #48, #49 (`d6d042d`) all `completed / success` |

### Hardware Verification Honesty Note (Read Carefully)
- **Directly Verified in Cloud Container (Linux Headless Chromium + SwiftShader software WebGL):** Exact WebGL2 draw-call counts (`39–40` across all 6 hulls), triangle counts, shader compilation with zero WebGL warnings/errors, visual frame composition & brake/parallax behavior, all 142 unit tests, and dual-bundle parity.
- **NOT Yet Measured on Physical Intel UHD 620 / D3D11 ANGLE:** Real integrated-GPU frame intervals (`p50 / p95 / p99 / max` FPS via `node handoff/probe.mjs Arclight.html 1366 768`) and Windows Edge/Chrome `npm run qualify`. **Astra 6.3 should run `probe.mjs` and `npm run qualify` immediately after `git pull origin main`** and record the UHD 620 telemetry before any live Cloudflare deploy.

---

## 4. Protected Invariants & Subtle Gotchas for Astra 6.3

1. **`tests/p1-budget.test.mjs` (5 new unit tests):**
   - Verifies `collapseProtoByMaterialBucket` merges untextured PBR meshes losslessly while preserving textured layers.
   - Verifies Jump Gate and Sector Station batched draw-call budgets.
   - Verifies `computeAdaptiveLateThresholdMs` (`18 ms` on Balanced/Ultra iGPU) and `postfx.warmUp()`.
   - Verifies boot shader barrier warms `count === 0` InstancedMeshes and falls back cleanly from `compileAsync`.
   - Verifies flight-feel contracts: `airbrakes.visible = true` (no `airbrakes.visible = brakeOpen >` toggle), `uCamPos` + `sunCone = smoothstep(0.96, 0.999, sunDot)` (no `exp(-d * 2.8)`), and 3-shell `atmosphere-fx.js` `uVel` / `vStreakAmt`.
2. **`tests/aaa-polish.test.mjs` Contracts Preserved:**
   - `smoothstep(-0.18, 0.18, gr.z)` in `src/sky.js`
   - `arclight-airbrake-v3` and `REVERSER_PLUMES` in `src/ship.js`
3. **If Priority 2 Modifies Blender Nacelle Proportions (`tools/fleet/fleet.py`):**
   - Because thrust-reverser cowls are permanently seated flush at `z = 4.96`, `width = 2.04` (`src/ship.js:buildAirbrakes`), if you alter engine nacelle spacing or length in `fleet.py`, re-check `airbrakes` stowed fit on that hull and re-run `node tools/fleet/bake-ao.mjs` before rebuilding bundles.
4. **Draw-Call Budget Headroom for Priority 2:**
   - Third-person Compat chase sits at **39–40 calls** (`5–6` calls of headroom under `<= 45`).
   - First-person cockpit (`src/cockpit.js`) replaces the external ship mesh while in pilot view, so giving each of the 5 ships distinct cockpit struts/cowls and Vanguard's forward-visible claws can stay comfortably `<= 42` calls if static cockpit frame parts are merged per material bucket (or via `collapseProtoByMaterialBucket`).

---

## 5. Next Level Roadmap & Priority 2 Launch Blueprint

Priority 1 is **closed**. Remaining priorities from `handoff/CLOUD-SUPER-HANDOFF.md` in order:

### Next Up: Priority 2 — Per-Airframe First-Person Cockpits & Gameplay Differentiation
- **Target Files:** `src/cockpit.js`, `src/ship.js`, `src/world/fleet.js`, `src/audio.js`, `src/sim/gcoin.js`, `src/view/gcoin-beacons.js`.
- **Concrete Execution Plan:**
  1. **Distinct Per-Hull Cockpit Architecture (`src/cockpit.js`):**
     - Parameterize canopy strut geometry, glareshield silhouette, accent trim (`craft.tint`), and class callsign/role badge on the center MFD for all 5 fleet hulls (`03` Spearhead fighter canopy, `04` Phantom stealth faceted frame, `07` Valkyrie classic explorer frame, `09` Vanguard armored industrial frame + forward-visible lower-left/right harvester claws when unlocked/deployed, `12` Reclaimer wide panoramic heavy utility canopy).
     - Keep forward center sightline 100% unobstructed and stay `<= 45` Compat draw calls in Pilot View (`C` twice).
  2. **Per-Class Acoustic Signatures (`src/audio.js`):**
     - Subtle harmonic timbre & thrust-reverser transient differentiation per hull class (e.g. crisp high-RPM turbine whine on `03` Spearhead, low-end resonant industrial rumble on `09` Vanguard / `12` Reclaimer) while keeping all 6 audio buses, mono downmix, captions, and `VOICE_ENABLED_CUES` invariants intact (`tests/audio-integration.test.mjs`).
  3. **Visible Upgrade Hardware Progression (`tools/fleet/fleet.py`, `src/ship.js`):**
     - Enhance Siphon Array, Overdrive Thrusters, and Shield Emitter tier visuals (silhouette + emissive accent response + siphon lock anchor alignment) without breaking pre-baked vertex AO in `src/view/fleet-ao.js` (re-run `node tools/fleet/bake-ao.mjs` if GLBs change).
- **Acceptance Gate:** Side-by-side `tools/preview.mjs cockpit` captures for `03`, `07`, `09`, `12` + `0` console errors + `<= 45` draw calls + full `npm test` + `verify:bundles` + `qualify`.

### Subsequent Priorities (After Priority 2)
- **Priority 3:** Live Cloudflare Worker router + D1 persistence (`/api/gcoin/claim`, `/profile`, `/leaderboard`) + offline-first signed receipt queue in `VoyageStore` (`file://` stays `httpAttempts: 0`).
- **Priority 4:** Planet low-orbit cohesion, intermediate-range (`150–900 m`) asteroid CLOD realism, active world siphon hazards & persistent Echo filing transformations.
- **Priority 5:** Multi-touch decoupled pointer tracking (`src/platform/input.js`), `visualViewport` mobile chrome responsiveness, and automated bounds assertions across all overlay sheets at `390x844`, `760x277`, `844x390`.

---

*Handoff signed off by Cloud Agent — ready for Astra 6.3 local takeover from `main`.*
