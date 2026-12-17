# OctoFusion Studio Engineering Protocol (Arclight)

> **Companion to:** `handoff/CLOUD-SUPER-HANDOFF.md` (base SHA `6cfebe9`)
> **Workbench:** OctoFusion (Visual Translator, Look-Dev Diff Gate, Modal Blender 4.2.3 LTS Forge & GitHub Actions Bridge)

This protocol extends the hard engineering invariants in `handoff/CLOUD-SUPER-HANDOFF.md` with a repeatable, visual-first **6-Stage Studio Loop** so every visual, 3D, shader, audio, and gameplay change moves Arclight strictly upward in craft and performance.

---

## 1. Non-Negotiable Baseline Invariants (Inherited from `main@6cfebe9`)

Every Priority 1–5 branch **must** preserve all baseline guarantees:

1. **120 Hz Headless Simulation / View Split:** Zero DOM or Three.js dependencies in `src/sim/*`, `src/world/*`, `src/core/*`, `src/audio/*`. Zero per-frame `new THREE.Vector3/Matrix4/Quaternion` allocations in hot loops.
2. **D3D11 ANGLE / Intel UHD 620 Shader Safety:** All GLSL uses `safePow`, guarded `normalize`/`acos`, and explicit `#include <tonemapping_fragment>` + `#include <colorspace_fragment>`. Never place `backdrop-filter` over the WebGL canvas.
3. **Immutable References & Basalt Lock:** Never modify `reference/Arclight.html` (SHA-256 `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3`) or drift basalt photometric targets (`0.0840` / `0.7155`).
4. **Measured Hardware Truth:** Intel UHD 620 `1366x768` Compat Adaptive baseline on `main@6cfebe9` is **58.14 FPS** (`p50 16.7 ms`, `p95 16.9 ms`, `p99 33.4 ms`, **max spike 233.2 ms**, **65–69 draw calls**, **137/137 tests**). Never claim UHD 620 frame-time parity from headless SwiftShader captures.

---

## 2. The 6-Stage OctoFusion Studio Loop

Every feature or asset iteration executes all 6 stages in order:

### Stage 1 — Visual Direction & Multi-Angle Reference Sheets
- Capture current in-engine screenshots first.
- Generate high-resolution engineering reference sheets (multi-angle ortho: front, side, top, 3/4 hero + material/emissive callouts) using Nano Banana 3 image generation before sculpting geometry or shaders.
- Lock silhouette clarity, focal hierarchy, panel rhythm, and emissive contrast before touching Blender.

### Stage 2 — Before Capture & Numeric Budget
- Record baseline screenshots across desktop (`1366x768`, `1600x900`), cockpit, close-up hero, and mobile (`390x844`, `760x277`, `844x390`).
- State the exact numeric budget up front (draw calls, triangle count, texture/gzip payload bytes, frame spike ms).

### Stage 3 — Modal Blender 4.2.3 LTS Cloud Forge & Vertex AO Bake
- Build procedural, editable Blender 4.2.3 LTS lofts (matching `tools/fleet/fleet.py` conventions: shared vertex-paint material batches, zero external loose texture dependencies, watertight joins, zero floating sub-parts).
- Render a **Cycles 2×2 Look-Dev Sheet** (hero 3/4, stern thrusters, silhouette/orthographic, close-up detail) on Modal compute.
- Run `tools/fleet/bake-ao.mjs` (4-bit Fibonacci hemisphere vertex AO) and `tools/fleet/pack.mjs` (deterministic gzip, `mtime: 0`) + `tools/fleet/check.mjs`.

### Stage 4 — OctoFusion Side-by-Side Zero-Downgrade Gate
- Load **Before / Reference (Slot A)** and **After / Candidate (Slot B)** inside OctoFusion Visual Studio (Curtain Slider + Side-by-Side mode).
- Inspect silhouette crispness, hull proportions, AO crevice grounding, emissive balance, and HUD legibility at full scale.
- **Hard Rule:** If Slot B looks boxier, flatter, noisier, or less legible than Slot A, **reject and iterate immediately**—never ship a visual regression.

### Stage 5 — Multi-Viewport PNG & Motion QA
- Run headless Playwright captures across `1366x768`, `1600x900`, `390x844`, `760x277`, and `844x390` plus cockpit and Hangar (`F2`) views.
- Capture short `.webm` flight/hangar motion sequences when changing camera, flight feel, shaders, or animations to inspect thruster plumes, parallax, and micro-stutters in motion.
- Verify **zero** console errors, **zero** page errors, and **zero** clipped HUD/Star Chart overlays.

### Stage 6 — Dual-Bundle Parity, Isolated PR & Honest Reporting
- Run the full parity gate locally and in GitHub Actions:
  - `npm run verify:ref`
  - `npm test`
  - `npm run build`
  - `npm run build:modular`
  - `npm run verify:bundles`
  - `node tools/fleet/check.mjs`
- Push atomically to an isolated feature branch (`agent/<task-slug>`), verify green CI, and open a PR summarizing:
  - Root cause & architecture changes
  - Exact numeric deltas (draw calls, bundle sizes, test counts)
  - Side-by-side visual verification notes
  - Clear separation between **local workbench**, **GitHub branch / PR**, **GitHub Actions CI**, and **live production** (`arclight.sahelflow.workers.dev`).
- Never merge to `main` or deploy to production without explicit operator approval.

---

## 3. Ordered Execution Queue (Synced with `CLOUD-SUPER-HANDOFF.md`)

| Priority | Target | Measurable Gate |
| --- | --- | --- |
| **P1 (Next)** | Compat draw calls & first-frame stall | Draw calls `65–69 -> <= 45`, eliminate `233.2 ms` shader stall via complete warm-up, `PostFX` half-res Dual-Kawase bloom + adaptive down-regulation |
| **P2** | Per-airframe cockpits & hull acoustics | Distinct first-person cockpits for `03 / 04 / 07 / 09 / 12`, differentiated engine acoustics, AO-safe upgrade hardware progression |
| **P3** | Cloudflare Worker & D1 G-Coin ledger | Live `/api/gcoin/*` Worker router + D1 double-entry ledger + offline-first `VoyageStore` sync (`file://` `httpAttempts: 0`) |
| **P4** | Visual depth & Sector 2/3 stakes | Intermediate `100 m–1200 m` asteroid sweep, grazing planet cloud parallax, non-clipping wingmen, persistent Echo deltas |
| **P5** | Touch ergonomics & safe-area bounds | Multi-touch pointer-ID separation (`src/platform/input.js`), `visualViewport` safe-area tracking, automated bounds checks across `390x844`, `760x277`, `844x390` |
