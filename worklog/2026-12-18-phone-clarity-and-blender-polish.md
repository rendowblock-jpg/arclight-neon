# 2026-12-18 — Phone Clarity, Smoothness, Umbra Arrival Fix & Blender 4.2.3 LTS Solar Exchange Mk.II

- **Branch:** `agent/phone-clarity-and-visual-polish` (base: `main` @ `c908ea841eac468a478b14a1cbd061155942283c`)
- **Author:** OctoFusion Cloud Studio (Neon)
- **Scope:** Strictly `rendowblock-jpg/arclight-neon` (no production deploy, no merge to `main`, immutable `reference/Arclight.html` and `evidence/*.json` untouched).

## 1. Root Causes Addressed

### A. Phone Graphics Clarity & Glitch Elimination
1. **Scrambled / black mobile HDR framebuffers (`src/view/postfx.js`):** WebGL2 mobile GPUs (notably older Adreno/Mali/iOS drivers) can fail or corrupt `HalfFloatType` FBO attachments when `EXT_color_buffer_float` / `EXT_color_buffer_half_float` is absent. Added explicit extension detection with safe `UnsignedByteType` fallback so offscreen post-processing never renders scrambled targets.
2. **Jagged edges on non-MSAA paths (`src/view/postfx.js`):** Added single-pass **FXAA-lite** (`sampleSceneAA`) inside `COMPOSITE_FRAG`, automatically enabled whenever `allocatedSamples === 0` — zero extra render passes or targets.
3. **Soft/blurred phone render resolution & micro-stutter (`src/view/orbit.js`, `src/main.js`, `src/hud.js`, `src/sky.js`, `src/view/atmosphere-fx.js`, `src/ui.css`):**
   - Raised compact-touch pixel budget from `850,000` → `1,150,000` (~`1.87` DPR on `390×844` / `844×390` hardware phones while keeping `760×277` at `2.0`).
   - Calmed touch adaptive resolution scaler (`minQuality` `0.84` compat / `0.78` balanced, `1650 ms` hold, `load > 0.16`, `2500 ms` cooldown) and added `holdAdaptiveScale(1200)` grace windows on resize, visibility restore, and warp arrival, plus rAF-coalesced `onResize`.
   - Fixed fractional-DPR blur on 2D HUD canvases (`Math.round(w * d)` + `ctx.setTransform(d, 0, 0, d, 0, 0)`), sky starfield anisotropy (up to `8×` + `LinearMipmapLinearFilter` + DPR-safe `0.95` scale floor), and physical pixel height for atmospheric motes/speed streaks.
   - Strengthened touch `#instruments` legibility via multi-layer `text-shadow` and darker `.readout i` track backing with zero `backdrop-filter`, zero box card, and zero text truncation.

### B. Umbra & Vesper Arrival Frame Spike (`133.3 ms` open item from `worklog/2026-12-17-transit.md`)
- **Cause:** On first arrival in Vesper or Umbra, PMREM environment maps were built lazily and sector-specific GPU geometry/texture uploads occurred on the first live draw frame.
- **Fix (`src/view/lighting.js`, `src/scene.js`):**
  - Added idempotent `lighting.warmUp()` iterating `SECTOR_ORDER` via `setSector(...)` and restoring the active sector behind the boot barrier so all 3 PMREMs are ready before flight begins.
  - Added a `16×16` offscreen `WebGLRenderTarget` warm-render pass for each sector immediately after `renderer.compileAsync` inside `savedState`, flushing GPU buffer/texture uploads ahead of flight.
- **Verified Software-GL Result:** On headless Chromium SwiftShader, Umbra teleport first-draw dropped from `107.9 ms` to `22.2 ms` (`2.9 ms` frame 2) with `0` new shader program compilations (`programs: 115` flat across sectors) and `42` draw calls (`<= 45` budget).

### C. Modal Blender 4.2.3 LTS `Solar Exchange Mk.II` & Exoplanet Surface Polish
- **Blender Asset (`assets/models/solar-exchange.glb`, `src/view/stations.js`, `src/scene.js`):**
  - Forged `Solar Exchange Mk.II` on Modal Blender 4.2.3 LTS (`solar-exchange-mk2-pbr`) strictly respecting the **2 draw-call mesh invariant** (`Hull_Static` + `Rotor_Habitat`, beveled octagonal spire, gold collars, sapphire solar wings with beveled titanium framing & gold busbars, beveled orange/pearl centrifuge habitat ring with 6 radial spokes, docking collars, twin shuttles).
  - Loaded asynchronously behind the boot barrier via `GLTFLoader` with `emissive = 0` plus selective `onBeforeCompile` vertex-hue glow strictly on cyan beacons and warm amber habitat windows (no full-mesh white-out), spinning `Rotor_Habitat` at `.135 * time`, and a synchronous procedural fallback for Node tests.
- **Planet & Companion Polish (`src/view/planets.js`):**
  - Upgraded Kepler's `!uDetail` (compat/mobile) shader with a 5-tap organic 3D-warped shoreline filter dissolving 2K JPEG coastline stairsteps, plus refined shallow-water depth and dual-lobe ocean specular glint.
  - Deepened Umbra `!uDetail` canyon relief contrast and upgraded companion exoplanets (`Iole`, `Lyra`, `Oros`) with sculpted planetary continents/ridges, sweeping latitude cloud bands, crisp terminator contrast, and Rayleigh horizon crescent glow.

## 2. Automated Verification

- `npm run verify:ref`: **PASS** (immutable `reference/Arclight.html` SHA-256 unchanged)
- `npm test`: **157 / 157 PASS** (`tests/phone-clarity.test.mjs` adds 6 unit tests covering float FBO fallback, FXAA-lite uniform wiring, `lighting.warmUp()`, compact-touch `1,150,000` pixel budget, `Solar Exchange Mk.II` 2-mesh invariant, and Kepler 5-tap organic shoreline filter)
- `npm run build` + `npm run build:modular` + `npm run verify:bundles`: **PASS**
- `git diff --check`: **PASS** (clean LF endings, zero trailing whitespace)
- **Headless Chromium SwiftShader Visual Audit:**
  - Desktop `1280×720` spawn + Solar Exchange Mk.II close-up: `37–41` draw calls, `solar-exchange-mk2` loaded (`true`), crisp metallic PBR + selective beacons/windows, smooth Kepler horizon, `0` console/page errors.
  - Phone landscape `844×390` (`hasTouch: true`) Kepler + Umbra: `41–42` draw calls, zero HUD overlaps, zero truncation, crisp `Solar Exchange Mk.II`, `Oros`, and Umbra relief, `0` console/page errors.

## 3. Honest Hardware Boundary

- All live browser measurements in this checkpoint were captured in headless Chromium on **SwiftShader software WebGL2** (`isSoftwareGl === true`, which caps DPR to `1.0`).
- Physical hardware verification remains for:
  1. Real Android/iOS touch devices (confirming `~1.87–2.0` hardware DPR sharpness, `60 fps` frame pacing, and touch-input latency under hardware GPU).
  2. Intel UHD 620 / desktop GPU re-probe confirming the `133.3 ms` Umbra arrival spike reduction on hardware.
