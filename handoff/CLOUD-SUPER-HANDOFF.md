# ARCLIGHT-NEON — Cloud Agent Super Handoff & Engineering Execution Spec

> **CLOUD DELIVERY UPDATE (2026-12-17):** **Priority 1 + Owner Visual Polish (Flush Aerospace Thrust-Reversers & Deep-Space 3D Parallax)** are **COMPLETE & MERGED TO `main`** (Compat draw calls `65–75 -> 39–40`, `142/142` tests, CI Runs #46–#49 green). See the full return handoff to Astra 6.3 in [`handoff/ASTRA-RETURN-SUPER-REPORT.md`](./ASTRA-RETURN-SUPER-REPORT.md) and [`worklog/2026-12-17-p1-cloud-delivery.md`](../worklog/2026-12-17-p1-cloud-delivery.md). **Next active work order: Priority 2.**


**Supersedes / extends**: [AGENTS.md](../AGENTS.md) · [docs/ARCHITECTURE-AND-SCALING.md](../docs/ARCHITECTURE-AND-SCALING.md) · [tools/fleet/README.md](../tools/fleet/README.md) · [worklog/2026-12-17-fleet.md](../worklog/2026-12-17-fleet.md)

This document is the authoritative continuation manual for any **Cloud Agent** picking up **ARCLIGHT-NEON** from `origin/main` after the `codex/flightcraft-fleet` + 2026-12-17 desktop/mobile/planet polish integration.

Read this entire specification **before writing a single line of code**. Its purpose is to enforce the exact engineering discipline, visual quality bar, hardware budget awareness, and multi-surface verification loop used to build the five-ship Blender fleet and orbital environment.

---

## 1. Current Verified Repository & Live State

| Surface | Verified State |
| --- | --- |
| **Canonical Branch** | `main` (fast-forwarded from `codex/flightcraft-fleet` + verified 2026-12-17 desktop/mobile/planet/AO polish) |
| **Playable Releases** | Single-file offline `Arclight.html` (`tools/build.mjs`) + modular content-hashed `dist/` (`tools/build-modular.mjs`, `sw.js`, `pack-manifest.json`, `_headers`) |
| **Immutable Reference** | `reference/Arclight.html` SHA-256 `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3` (`npm run verify:ref`) |
| **Automated Test Suite** | `137 / 137` passing (`npm test` across `tests/*.test.mjs`, including `orbital-approach.test.mjs`, `rock-queries.test.mjs`, `fleet.test.mjs`, `gcoin.test.mjs`, `aaa-polish.test.mjs`) |
| **Live Production URL** | `https://arclight.sahelflow.workers.dev/` (Cloudflare Workers Static Assets; currently serves `1374f18` — re-deploy `dist/` after verified milestones only) |
| **5-Ship Blender Fleet** | `assets/models/fleet/{03,04,07,09,12}.glb` forged in Blender 4.2 via `tools/fleet/fleet.py` & `forge.py` + `07` slot Legacy Mk-IV (`assets/models/arclight-mk4-07.glb`) |
| **Latest Measured Hardware Baseline** | Intel Core i5-8350U / **Intel UHD Graphics 620** (`1366x768`, `compat` adaptive): **`58.14 FPS`**, `p50 16.7 ms`, `p95 16.9 ms`, `p99 33.4 ms`, max spike **`233.2 ms`**, `over34: 7`, `over50: 3`; draw calls **`65–69`** (5 fleet ships) / `75` (Legacy Mk-IV) |

### What Is Already Built & Verified
1. **Five Playable Airframes + Interactive Hangar (`F2`)**:
   - `07` **Valkyrie** (default multirole), `03` **Spearhead** (interceptor), `04` **Phantom** (recon/stealth), `09` **Vanguard** (heavy harvester, +180 m vault lock), `12` **Reclaimer** (industrial utility), plus Legacy Mk-IV toggle on slot `07`.
   - Deterministic pre-baked 4-bit Fibonacci hemisphere vertex AO (`src/view/fleet-ao.js` generated via `tools/fleet/bake-ao.mjs`) plus analytic planet-disc bounce illumination & ion nozzle plume spill (`src/ship.js`).
   - Hangar (`src/view/hangar.js`) supports orbit drag, keyboard arrows, `-`/`+` zoom, Front/Rear flip, stats readout, and durable craft selection across reload (`VoyageStore`).
2. **Phone-First Portrait (`390x844`) & Short Landscape (`760x277`) Ergonomics**:
   - `src/hud.js`, `src/main.js`, `src/ui.css`, `src/view/camera.js`, `src/view/journal.js`, `src/view/orbit.js`: Non-colliding safe-area HUD variables (`--port`, `--starboard`, `--roof`, `--base`, `--rail`, `--panel`, `--message-width`), fixed broken thrust/boost selector (`#instruments .thrust i`), Pause-menu touch toggles (`Light`, `Gear`), quick Hangar top-nav button, touch DPR cap (`pixelBudget()`), Android landscape chase framing, and zero-clip Star Chart inspector at `760x277`.
3. **Planetary Compat Relief & Orbital Living Traffic**:
   - `src/view/planets.js`: Zero-extra-draw-call Compat planetary relief (shallow coastal shelf tint, twilight foothills, contour city layout, 2-layer shearing cloud decks, Umbra canyon/gully/scarp shelves).
   - `src/view/orbit.js`: Two low-orbit survey wingmen (`createOrbitalPair()`) orbiting Kepler without allocating per frame.
   - `src/sim/mission-bridge.js` & `src/world/rocks.js`: Smooth progressive `orbitalApproach` braking curve (preserving tangent velocity, airless moon safety) and `~0.33 ms` long-ray Echo rock-occlusion grid queries.
4. **G Coin Extraction Economy & Cloudflare Verifier Scaffold**:
   - `src/sim/gcoin.js`, `src/view/gcoin-beacons.js`: Instanced Orbital Vault Beacons, 3D rotating G Coin medallions, siphon beam lock, banking receipts, and upgrade tiers persisted in `VoyageStore`.
   - `worker/gcoin-verifier.js` + `worker/schema.sql`: Pure deterministic claim validation (`verifyBankClaim`, `buildD1LedgerBatch`) and D1 double-entry schema (`pilots`, `gcoin_ledger`, `pilot_upgrades`). **Not yet wired to a live Worker fetch handler or D1 binding.**

---

## 2. The Astra 6.3 Engineering Protocol (Mandatory Rules)

Past Cloud Agent iterations (`PR #3`–`PR #5`) passed CI unit tests while introducing **visual regressions** (an inferior Mk-IV mesh, uncleaned seams) and **draw-call bloat (`131–171` calls)** because checks verified headers and unit assertions instead of rendered frames and hardware metrics.

**NEVER treat green CI (`npm test`, `npm run verify:bundles`) as proof of game or visual quality.** Every task you accept MUST execute this closed loop:

1. **CAPTURE BEFORE**: Boot `?qa=1` (or `tools/preview.mjs` / `tools/fleet/check.mjs`) on the current build before touching code. Save baseline screenshots and read current draw calls, triangles, and `probe.mjs` timings.
2. **SPEC & BUDGET**: State exact numeric targets (draw call delta, ms budget, viewport matrix, sim invariants) before writing edits.
3. **BUILD WITH HARD INVARIANTS**:
   - **Strict Sim/View Split**: `src/sim/`, `src/world/`, `src/flight.js` must remain headless Node-clean at fixed `120 Hz` (`SIM_DT = 1/120`). `src/scene.js` and `src/view/*` are **strictly read-only** consumers (`tests/contacts.test.mjs`).
   - **Zero Per-Frame Heap Allocations**: Never allocate `new THREE.Vector3()`, `new THREE.Quaternion()`, temporary arrays, or un-cached DOM strings inside hot `update()` / `draw()` paths.
   - **Intel UHD 620 / D3D11 ANGLE Safety**: Wrap non-constant `pow(x, e)` with `safePow` (`x > 1e-4 ? pow(x, e) : 0.0`); guard `normalize()` and `acos()`; include `#include <tonemapping_fragment>` and `#include <colorspace_fragment>` in custom opaque PBR scene shaders; never use CSS `backdrop-filter` over WebGL.
   - **Preserve Reference & Basalt Calibration**: Never touch `reference/Arclight.html` or `evidence/*.json`. Keep basalt mean luminance `0.0840` and Scharr cavity mean `0.7155` in `src/field.js` / `src/view/atmosphere-fx.js`.
   - **PowerShell 5.1 Compatibility**: On Windows shells, avoid `&&`/`||`; chain with `;` and check `$LASTEXITCODE`.
4. **VISUAL + MULTI-VIEWPORT PROOF (AFTER FINAL EDIT)**:
   - Run **both** desktop (`1366x768`, `1600x900`) and touch phone viewports (`390x844` portrait + `760x277` short landscape + close-up craft + cockpit) via headless Chrome (`playwright-core`).
   - **Visually inspect every PNG** yourself! Check button overlap, bottom clipping against `dialog#overlay`, ship silhouettes from rear/front/chase/cockpit, planet limb transitions, lighting response, and thruster plumes.
   - Inspect headless Chrome WebGL console for **zero** `THREE.WebGLProgram`, `Shader Error`, `INVALID_OPERATION`, `CONTEXT_LOST`, and zero network requests in `file://` mode.
5. **DUAL-BUNDLE PARITY BEFORE COMMIT**:
   - GitHub Actions runs `npm run verify:bundles` **before** rebuilding. Every source or asset edit MUST be followed by `npm run build` AND `npm run build:modular` AND `npm run verify:bundles`.
6. **HONEST REPORTING**:
   - Never extrapolate timings, invent hardware runs not actually executed, or claim Intel UHD 620 parity from a headless VM CPU rasterizer without explicitly stating the environment used.

---

## 3. Prioritized Engineering Work Orders

Work through these priorities in order. Ship each priority as a small, verifiable, cleanly tested increment — never stack unverified speculative rewrites.

### ~~Priority 1 — Close Draw-Call Budget (`65–69 -> <= 45`) & Crush `233 ms` Frame Spikes~~ **[COMPLETED ON `main` — See `handoff/ASTRA-RETURN-SUPER-REPORT.md`]**
- **Problem**: Earlier baseline compat ran at **`35–42`** draw calls. Adding the 5-ship fleet, orbital pair, and G Coin vault props raised compat draw calls to **`65–69`** (`75` on Mk-IV) with **`max: 233.2 ms`** (`over34: 7`, `over50: 3`) in `worklog/2026-12-17-fleet-probe.json`.
- **Target Files**: `src/view/gcoin-beacons.js`, `src/view/orbit.js`, `src/view/stations.js`, `src/ship.js`, `src/scene.js`, `src/view/postfx.js`, `src/world/fleet.js`.
- **Concrete Actions**:
  1. Audit per-object draw calls using `scene.renderer.info.render.calls` across sectors: merge static hull sub-meshes/trusses or convert repeated beacon rings, pylons, medallions, and orbital pair trim into `THREE.InstancedMesh` / merged material buckets so Compat baseline sits `<= 45` draw calls.
  2. Eliminate remaining `233 ms` mid-flight shader stall (`scene.js`): ensure all beacon, siphon beam, fleet upgrade mesh, orbital pair, and Echo shader variants compile during initial warm-up (`renderer.compile` with representative dummy visibility states).
  3. Implement `docs/ARCHITECTURE-AND-SCALING.md` §3C for `balanced` / `ultra`: begin `PostFX` Dual-Kawase bloom downsample chain at half-res of `sceneRT` and add frame-time adaptive scale down-regulation when intervals exceed `18 ms` on integrated GPUs.
- **Acceptance**: Compat draw calls `<= 45` (verified on fleet hulls `07/03/04/09/12`), `0` shader/WebGL warnings during 3-sector circuit, `node handoff/probe.mjs Arclight.html 1366 768` spike reduced significantly and recorded.

### Priority 2 — Per-Airframe First-Person Cockpits & Gameplay Differentiation
- **Problem**: Switching ships changes third-person mesh (`03`/`04`/`07`/`09`/`12`) and speed/turn constants, **but first-person cockpit (`src/cockpit.js`) and audio remain identical across all ships**, and upgrade attachments/claw mechanics need deeper tactile differentiation.
- **Target Files**: `src/cockpit.js`, `src/ship.js`, `src/world/fleet.js`, `src/audio.js`, `src/sim/gcoin.js`, `src/view/gcoin-beacons.js`.
- **Concrete Actions**:
  1. Give each class (`03` Spearhead, `04` Phantom, `07` Valkyrie, `09` Vanguard, `12` Reclaimer) distinct cockpit canopy struts/cowls, tint trims matching `craft.tint`, forward-visible hardware cues (e.g. Vanguard's dual harvester claws visible in lower-left/right FOV when unlocked/deployed), and class badge telemetry on the MFD.
  2. Differentiate acoustic engine harmonic timbre and thrust-reverser transient punch subtly per hull class in `src/audio.js` while keeping all 6 audio mixes and `VOICE_ENABLED_CUES` invariants intact.
  3. Polish visible upgrade hardware progression (Siphon Array, Overdrive Thrusters, Shield Emitter in `fleet.py` / `ship.js`) so each tier visually transforms silhouette, emissive accent response, and siphon lock geometry without breaking baked AO in `src/view/fleet-ao.js`.
- **Acceptance**: Side-by-side cockpit screenshots (`tools/preview.mjs cockpit`) of `03`, `07`, `09`, `12` show unmistakable class silhouettes and readable MFDs with zero sightline blocking.

### Priority 3 — Live Cloudflare D1 + Worker Persistence & Security Hardening
- **Problem**: `worker/gcoin-verifier.js` and `worker/schema.sql` pass offline unit tests (`tests/gcoin.test.mjs`), but have no live Worker entrypoint, `wrangler.toml`/binding setup, pilot authentication, or client online-sync queue in the browser runtime.
- **Target Files**: `worker/` (add Worker router), `wrangler.*` (config for `arclight` Worker + D1 binding — **no secrets committed**), `src/platform/storage.js`, `src/sim/gcoin.js`, `src/hud.js`, `src/view/journal.js`.
- **Concrete Actions**:
  1. Implement Worker entrypoint routing `/api/gcoin/claim`, `/api/gcoin/profile`, `/api/gcoin/leaderboard` before falling through to `env.ASSETS.fetch(request)`. Keep static asset headers in `dist/_headers` untouched.
  2. Bind D1 parameterized queries via `buildD1LedgerBatch()`, add idempotent `REPLAY_NONCE` handling, server-side rate limiting, and pilot token verification so client saves cannot forge G Coin balances.
  3. Add progressive offline-first sync in `src/platform/storage.js` / `gcoin.js`: offline sessions (`file://` or disconnected PWA) queue signed receipts locally in `VoyageStore` and flush cleanly when online against `arclight.sahelflow.workers.dev` without stalling the 120 Hz flight loop.
- **Acceptance**: Miniflare / local Worker integration tests verifying claim, replay rejection, tamper rejection, upgrade spend, and fallback to pure offline `file://` mode (`httpAttempts: 0`).

### Priority 4 — Planet Approach Cohesion, Intermediate Rock Realism & Active World Depth
- **Problem**: Planet compat relief (`src/view/planets.js`) and orbital wingmen (`src/view/orbit.js`) are in place, but high-altitude orbit-to-low-orbit visual transition and intermediate-range asteroid realism (`150 m – 900 m`) still leave headroom for AAA polish, alongside deeper gameplay stakes in Sector 2 (`Vesper`) and Sector 3 (`Umbra`).
- **Target Files**: `src/view/planets.js`, `src/field.js`, `src/view/atmosphere-fx.js`, `src/view/nacre-mesh.js`, `src/view/stations.js`, `src/view/orbit.js`, `src/view/echo-fx.js`.
- **Concrete Actions**:
  1. Audit asteroid transitions across `100 m`, `250 m`, `600 m`, `1200 m` via `?qa=1` `teleport`: ensure rock albedo luminance (`0.0840`), rim scatter, micro-detail fade, and dyadic CLOD morph (`180/720/2880/11520` tris) blend without sharpness "popping" during thrust approach.
  2. Deepen planetary horizon glow and cloud-shadow parallax during low-orbit grazing flights on Kepler and Vesper (`getPlanetProximity()`), and ensure orbital patrol wingmen avoid clipping stations/gates and carry faint thruster trails/transponders.
  3. Expand interactive world affordances: risk/reward timed siphon hazards (e.g. magnetic pulse / ring-ice wake dodging near Vesper Spire vaults), docked station bay lighting/ambient life, and persistent visual transformation after Echo filings across all 9 expedition sites.
- **Acceptance**: Multi-distance asteroid sweep screenshots + Kepler/Vesper/Umbra low-orbit captures inspected cleanly; zero collision/docking regressions across `tests/orbital-approach.test.mjs`, `tests/rock-queries.test.mjs`, and `tests/voyage-integration.test.mjs`.

### Priority 5 — Real Mobile Touch Ergonomics & Responsive Viewport Matrix
- **Problem**: Portrait `390x844` and short landscape `760x277` now avoid overlap/clipping in static & autopilot probes, but extended manual touch flight (simultaneous steering + `THR+` / `Boost`, dynamic `visualViewport` changes when mobile browser chrome hides/shows, ultra-narrow landscape `<= 320px` height) needs deeper ergonomics & automated stress assertions.
- **Target Files**: `src/platform/input.js`, `src/hud.js`, `src/ui.css`, `src/main.js`, `tools/preview.mjs`.
- **Concrete Actions**:
  1. Upgrade multi-touch gesture handling in `src/platform/input.js`: dedicated decoupled right/left touch pointer ID tracking so simultaneous steering swipe and `THR+` / `Boost` / `Brake` holds never drop or cross-steal pointer captures.
  2. Respond cleanly to `window.visualViewport` resize events on mobile Android Chrome/Safari so `--roof` / `--base` never leave controls beneath bottom gesture pills when scrolling/address-bar collapses.
  3. Extend `tools/preview.mjs` touch check (`--all-sheets` / overlay check) to assert **every button in Pause, Fleet Hangar, Journal, and Star Chart sits within `dialog#overlay` bounds (`<= overlayRect.bottom` AND inside viewport `innerHeight`)**, across both `760x277`, `844x390`, and `390x844`.
- **Acceptance**: All overlay sheets + live multi-touch steering + boost + braking pass automated bounds assertions and visual inspection across `390x844`, `760x277`, and `844x390`.

---

## 4. Mandatory Command Checklist (Run Before Every Push to `main`)

Run in repo root (`Arclight-Neon`):

```powershell
npm run verify:ref; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run build:modular; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run verify:bundles; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node tools/fleet/check.mjs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node tools/preview.mjs touch 760 277; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node tools/preview.mjs touch 390 844; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm run qualify
```

For performance changes, also run and record exact output (`renderer`, internal buffer dimensions, `calls`, `fps`, `p50/p95/p99/max`):

```powershell
node handoff/probe.mjs Arclight.html 1366 768
```

Never commit `review/`, `*.log`, `.env`, Modal credentials, or Cloudflare tokens. If modifying any Blender airframe (`tools/fleet/fleet.py`), copy approved GLBs to `assets/models/fleet/` and re-run `node tools/fleet/bake-ao.mjs` before rebuilding bundles.
