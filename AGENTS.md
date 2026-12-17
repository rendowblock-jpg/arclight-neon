# ARCLIGHT-NEON — Agent Engineering Handbook

**[Two-thumb flight and gate transit · implementation and checks](worklog/2026-12-17-transit.md)** · [Startup and verification](START-HERE.md) · [Measured baseline](worklog/2026-12-17-flight-review.md)

Read [Flight direction and acceptance criteria](docs/09-FLIGHT-DIRECTION.md) when resuming work. It records the owner's landscape-first priorities, rendering strategy, evidence requirements and the distinction between repository and deployed builds.

Use this handbook and [architecture](docs/ARCHITECTURE-AND-SCALING.md) for engineering rules. Review media and unfinished patches belong outside the playable build.

---

## 1. Repository Boundaries & Immutable Assets

1. **Workspace scope**: Work strictly inside the repo root containing `package.json`, `src/flight.js`, `handoff/verify.mjs`, and `reference/Arclight.html`. Do not touch sibling archive folders (`Arclight/`, `Arclight-Recovery-*`, `ARCLIGHT-HANDOFF/`).
2. **Never modify `reference/Arclight.html` or `evidence/*.json`**:
   - Classic Reference SHA-256: `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3`.
   - Verified by `npm run verify:ref` and enforced in GitHub Actions (`.github/workflows/ci.yml`).
3. **Dual-bundle contract (MUST stay synchronized)**:
   - `Arclight.html`: Self-contained single-file offline release built by `tools/build.mjs`. Must work via `file://` with zero external HTTP requests (`httpAttempts: 0`).
   - `dist/`: Content-hashed ES2021 modular release built by `tools/build-modular.mjs`, including `index.html` (network-first navigation + `controllerchange` auto-reload), `sw.js` (SRI-verified atomic Service Worker cache), `pack-manifest.json`, `assets/*`, and `_headers` (Cloudflare Workers cache rules).
   - **CI Gate Rule**: GitHub Actions runs `npm run verify:bundles` **before** rebuilding. Any change to `src/` or `assets/` MUST be followed by `npm run build` and `npm run build:modular` so checked-in bundles match source bit-for-bit before committing.

---

## 2. Architecture & Non-Negotiable Code Invariants

- **Strict Sim / View separation**:
  - `src/sim/` + `src/world/` + `src/flight.js` run headless in Node.js (zero WebGL/DOM assumptions) on a fixed **120 Hz** physics step (`SIM_DT = 1/120` in `src/sim/clock.js`).
  - `src/scene.js` and `src/view/*` are **strictly read-only visual consumers**. `createField`, `createNacreWorld`, `createStations`, etc. must NEVER mutate `flight`, `catalog`, or `pose` (enforced by `tests/contacts.test.mjs`).
- **Zero per-frame GC allocations in hot loops**:
  - Never allocate `new THREE.Vector3()`, `new THREE.Quaternion()`, or build large DOM strings per frame inside `update()`/`draw()` paths (`tests/aaa-polish.test.mjs` asserts this on `hud.js` and `mission-bridge.js`). Reuse module-level scratch objects and dirty-check DOM `innerHTML` writes.
- **No `backdrop-filter` over WebGL**: Avoid CSS `backdrop-filter` on modals/dialogs (`dialog::backdrop`) — causes compositor stalls on Intel UHD 620.
- **D3D11 / ANGLE shader safety**:
  - Wrap every `pow(x, e)` on non-constant bases with `x > 1e-4 ? pow(x, e) : 0.0` (`safePow`).
  - Guard `normalize()` against zero-length vectors and avoid `acos()` outside `[-1, 1]`.
  - Include `#include <tonemapping_fragment>` and `#include <colorspace_fragment>` in custom WebGL ShaderMaterials that render opaque PBR geometry directly to the scene buffer.
- **PBR Calibration & Continuity**:
  - Asteroid monolithic basalt maps (`assets/pbr/asteroid-rock-albedo.webp`, `asteroid-rock-nrm.webp`) have calibrated linear mean luminance **`0.0840`** and Scharr cavity mean **`0.7155`**. Preserve these calibration constants in `src/field.js` and `src/view/atmosphere-fx.js` so LOD fades cause zero luminance/contrast shifts.
  - Asteroid geometry uses a 4-tier 1:4 dyadic spherical geomorphing pyramid (`buildAsteroidLodPyramid` in `src/field.js`, `180 / 720 / 2,880 / 11,520` tris) with a single shared `refMaxR` and `relDist` shader LODs. Keep every `inDist..outDist` hysteresis band strictly outside the finer tier's `morphEnd` and inside the coarser tier's `morphStart`.
- **Voice Pack Completeness**:
  - `VOICE_ENABLED_CUES` in `src/audio/voice.js` must remain 100% backed by studio `.mp3` clips in `src/audio/voice-assets.js` (no unbacked OS speech synthesis fallbacks in automated cues).
- **Platform Line Endings**:
  - Keep LF line endings across `src/`, `tools/`, `tests/`, and `dist/` outputs where hashed (note `tools/build-modular.mjs` normalizes `\r\n` -> `\n` during verification; test in PowerShell 5.1 using `;` instead of `&&`).

---

## 3. Performance Target & Visual Verification Workflow

- **Primary hardware baseline**: Intel Core i5-8350U / **Intel UHD Graphics 620** (D3D11 ANGLE) at `1366x768`, default tier `compat` with adaptive internal scaling (~`57.9 FPS`, `p50 16.7 ms`, `p95 17.0 ms` over full 3-sector circuit).
- **Higher tiers**: `balanced` and `ultra` enable full-octave low-orbit planet detail, Nacre micro-relief, and Karis-weighted Dual-Kawase HDR bloom (`src/view/postfx.js`). Keep `compat` draw calls low (~35–42 calls).
- **Mandatory Visual QA Rule**: Never declare visual or shader work complete from green unit tests alone.
  - Boot `?qa=1` in Chromium (`window.__ARCLIGHT_QA__` provides `teleport(sector, pos, lookAt)`, `flight`, `mission`, `scene.setTier(...)`) to capture affected angles and distance sweeps, and visually inspect the rendered PNGs before finishing.

---

## 4. Standard Engineering Workflow & Commands

Run these before every commit (PowerShell or POSIX):

```bash
npm run verify:ref      # Verify immutable reference/Arclight.html SHA-256
npm test                # Run unit, simulation, audio and continuity tests
npm run build           # Rebuild standalone offline Arclight.html
npm run build:modular   # Rebuild dist/ + sw.js + pack-manifest.json + _headers
npm run verify:bundles  # Mandatory before push: confirm bundles match source & hashes
```

Full release qualification & hardware probing (before releases/merges to `main`):

```bash
npm run qualify         # 11-stage headless + Chrome WebGL2 suite (writes worklog/qualification-report.json)
npm run probe:1366      # 50s hardware frame-pacing probe on Arclight.html at 1366x768
npm run probe:1080      # 1920x1080 frame-pacing probe
```

Local modular server (HTTPS-like Service Worker test):

```bash
node tools/serve.mjs 4173   # Serves dist/ at http://127.0.0.1:4173/
```

---

## 5. Production Hosting (Cloudflare Workers)

- **Live URL**: `https://arclight.sahelflow.workers.dev/`
- **Worker Name**: `arclight` on Cloudflare Workers Static Assets (`dist/` + `dist/_headers`, `no-cache` for `/`, `/index.html`, `/sw.js`, `/pack-manifest.json`; `immutable` 1-year cache for hashed assets).
- **Deploying**: Rebuild `npm run build:modular`, confirm `npm run verify:bundles` passes, upload changed `dist/` asset hashes to the `arclight` Worker assets upload session, and publish with the completion JWT (either via Cloudflare MCP/API or `wrangler` with Workers Static Assets). Keep `observability.enabled` + `logs` + `traces` enabled.
