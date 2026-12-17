# ARCLIGHT-NEON — Architecture & Scaling Manual

**[Current assignment · Two-thumb flight and gate transit](../handoff/NEON-FLIGHT-2026-12-17.md)** · [Startup and verification](../START-HERE.md) · [Measured baseline](../worklog/2026-12-17-flight-review.md)

This document maps every subsystem in **ARCLIGHT-NEON** (`src/`, `assets/`, `tools/`, `tests/`) and provides concrete extension recipes for scaling content, graphics fidelity, audio, and cloud backend features without breaking determinism, offline support, or Intel UHD 620 frame pacing.

---

## 1. End-to-End Runtime Architecture

```text
Browser Input / Gamepad / Touch (src/platform/input.js, bindings.js)
        │
        ▼
Fixed 120 Hz SimulationClock (src/sim/clock.js, SIM_DT = 1/120, cap 12 steps/frame)
  ├── Flight & Swept Contacts  (src/flight.js, src/sim/contacts.js, src/world/rocks.js)
  ├── Navigation & Autopilot   (src/sim/nav.js, src/world/graph.js)
  ├── Rotating Frames & Bodies (src/world/frames.js, src/world/expedition.js)
  ├── Echo Triangulation       (src/sim/echo.js, src/sim/mission-bridge.js)
  ├── Docking & Nacre Landing  (src/sim/docking.js, src/sim/nacre.js, src/world/nacre-terrain.js)
  └── Durable Save Store       (src/platform/storage.js — VoyageStore w/ SHA-256 + 2-gen rollback)
        │
        ▼  capturePose() / interpolatePose(prev, curr, alpha)  [READ-ONLY]
Render & Audio Pipeline (src/main.js -> src/scene.js)
  ├── Sky & Planets            (src/sky.js, src/view/planets.js, src/view/lighting.js)
  ├── Dyadic CLOD Asteroids    (src/field.js)
  ├── Nacre Cube-Sphere CDLOD  (src/view/nacre-mesh.js)
  ├── Stations, Gates, Traffic (src/view/stations.js, src/gate.js)
  ├── Hero Ship & 3-MFD Cockpit(src/ship.js, src/cockpit.js)
  ├── Echo & Atmosphere FX     (src/view/echo-fx.js, src/view/atmosphere-fx.js)
  ├── PostFX HDR Bloom         (src/view/postfx.js — Compat direct / Balanced & Ultra Kawase HDR)
  ├── Holomap, Journal & HUD   (src/view/holomap.js, src/view/journal.js, src/hud.js)
  └── 6-Bus Web Audio + Voice  (src/audio.js, src/audio/synthwave.js, src/audio/voice.js)
```

### Runtime Boot & Adaptive Scaling (`src/main.js` + `src/scene.js`)
- Queries `?qa=1` (exposes read-only/QA test hooks `window.__ARCLIGHT_QA__` for Playwright harnesses).
- Loads all 11 Nano Banana PBR maps once via `loadPBRTextures()` (`src/view/pbr-textures.js`, `NoColorSpace` for packed normals, `SRGBColorSpace` for albedo, max 8x anisotropy).
- Compiles Three.js programs across sectors during init so mid-flight jumps avoid shader-compile hitches.
- Adaptive viewport scaler adjusts internal pixel scale smoothly down/up within tier bounds to protect 60 Hz frame pacing under load while preserving native sharpness when headroom exists.

---

## 2. Subsystem Inventory

### Simulation & World (`src/sim/`, `src/world/`, `src/flight.js`)
| Module | Responsibility | Key Contracts |
| --- | --- | --- |
| `src/sim/clock.js` | Fixed 120 Hz accumulator (`SIM_DT = 1/120`), `capturePose`, `interpolatePose` | Replay-identical across 20–144 Hz display rates |
| `src/flight.js` | 6-DOF Coupled / Inertial Drift physics, boost capacitor, 2-stage reversers, autopilot, swept contacts | Manual steering/thrust overrides autopilot cleanly |
| `src/sim/contacts.js` | Exact swept segment-sphere (`sweepSegmentSphere`, `findEarliestContact`) | Deterministic tie-breaking by stable `rock.id` |
| `src/world/rocks.js` | Seeded spatial-hashed rock catalog (`createRockCatalog`, `GRID_CELL = 512`) | Zero per-tick heap allocations; read-only in view |
| `src/world/graph.js` | Sector definitions, sun/key/bounce lighting vectors, gate topology (`compileRouteGraph`) | Supports adding sectors via data (`tests/voyage-integration.test.mjs`) |
| `src/world/frames.js` | Rotating body coordinate transforms & frame velocities | Keeps rotating stations/moons deterministic |
| `src/world/expedition.js` | Stations (`meridian`, `spindle`, `cairn`), 9 Echo sites, world delta copy (`WORLD_DELTA_COPY`) | Synced with `handoff/expedition.json` |
| `src/world/nacre-terrain.js` | Analytical spherical SDF terrain heightfield, craters, canyon, flat pads (`rim-pad`, `shadow-basin`) | Shared 1:1 by physics (`src/sim/nacre.js`) and mesh (`src/view/nacre-mesh.js`) |
| `src/sim/echo.js` | Parallax ray triangulation (`triangulateRays`, min 350 m baseline, rock occlusion checks, 5 Hz ribbon) | Blocks degenerate/occluded fixes; tracks 3-site main & 9-site endings |
| `src/sim/docking.js` | Station clearance, manual capture envelope, assisted spline, abort/undock, rotating berth lock | `.reset()` vs `.abort()` distinct semantics |
| `src/sim/nacre.js` | Orbital gravity well, gear deploy kinematics (`Y` toggle everywhere + auto on descent), slope/speed landing checks | Works standalone or via `flight.tick()` |
| `src/sim/mission-bridge.js` | Bridges simulation discoveries, Finale beacon/ribbon playback, and `toEchoRenderSnapshot()` | Uses static scratch `Vector3` objects (no per-frame allocs) |

### Rendering & UI (`src/view/`, `src/*.js`)
| Module | Responsibility | Key Optimization / Craft Details |
| --- | --- | --- |
| `src/sky.js` | JWST deep-space starfield, dual-hemisphere seamless Milky Way dome (`smoothstep(-0.18, 0.18, gr.z)`), solar disc | Depth-tested so hidden sky pixels skip shading on Compat |
| `src/view/planets.js` | 3D Kepler + night cities + cloud shell, Tide, Vesper + ring shadow, Rime, Umbra, Analytic Rayleigh+Mie atmo shells, `getPlanetProximity` | Quintic C2 3D lattice noise (`uLattice`), low-orbit fractal shoreline UV warp |
| `src/field.js` | Asteroid field & warp/velocity streaks (`createField`, `buildAsteroidLodPyramid`) | 4-tier dyadic geomorphing CLOD (`180/720/2880/11520` tris), shared `refMaxR`, `relDist` bump/AO fades calibrated to `0.084` / `0.7155` |
| `src/view/nacre-mesh.js` | 6-face welded cube-sphere CDLOD terrain + landmark towers/pads + near-ship rock clutter + thruster dust pool | Orbital coarse index buffer `< 0.75 * totalTris` beyond 7.2 km (hysteresis 6.4 km), `< 7.5 m` global error, `< 0.15 m` pad flatness |
| `src/ship.js` | Hero spacecraft *Arclight 07*: articulated landing gear squat, 2-stage translating thrust reversers + hydraulic pistons + spill plumes, RCS jets, searchlight | Airbrakes flush-stowed (`visible = brakeOpen > 0.004`), Nano Banana `shipSkin` PBR |
| `src/cockpit.js` | First-person pilot cockpit with 3 live canvas MFDs (Attitude/Docking, Echo/Radar, Systems), procedural canopy metal grain | Respects `#hud` margins & reduces screen obstruction |
| `src/view/stations.js` | Meridian (Kepler), Spindle (Vesper ring), Cairn (rotating Nacre) hard-surface stations, Silent Relay, billboarded traffic wakes | PBR hull panels, bay floodlights, docking beacons |
| `src/gate.js` | Jump gates with structural titanium ribs, amber beacons, translucent animated aperture shader | Bloom-calibrated above `1.15` HDR threshold |
| `src/view/atmosphere-fx.js` | Upper-atmo/cosmic vapor dust (`760` points), Vesper ring-plane crystalline basalt/ice shards (`240` instanced), hyperspace warp sheath | Constant `540 m` wrap box + `aRank` fade-in (zero teleport/blink on ring entry) |
| `src/view/postfx.js` | Post-processing pipeline (`compat`, `balanced`, `ultra`) | Karis-weighted bright-pass + Dual-Kawase downsample/upsample bloom; `setTier()` frees targets in `compat` |
| `src/view/echo-fx.js` | 3D cyberspace survey rays, triangulation lock reticles, Finale skyward beacon (near-camera faded) & ribbons | Uses depth testing so Echo layers cleanly behind asteroids/hull |
| `src/hud.js`, `src/view/holomap.js`, `src/view/journal.js` | Minimalist flight HUD (`lastApproachHtml`-cached), 3D/Flat interactive Holomap w/ label overlap solver (`resolveLabelLayout`), Expedition Journal & Export/Import | Mobile-friendly (`390x844`) and accessibility-ready (`src/platform/accessibility.js`, `captions.js`) |

### Audio (`src/audio.js`, `src/audio/*`)
- **6 independent submix buses**: Music, Voice/Alerts, Engines, Mechanics (gear/reversers/RCS), Echo, Interface — plus post-fader room sends, warm `1650 Hz` dynamic vocal-pocket EQ ducking (instead of crushing full-mix volume), and analog tape-saturated procedural electro-wave synthwave tracks per sector (`src/audio/synthwave.js`).
- **`AvionicsVoiceEngine` (`src/audio/voice.js`)**: Multi-persona voice cues with queue-safe release, cooldowns, and 24+ studio MP3 clips (`assets/audio/voices/*.mp3` wired via `src/audio/voice-assets.js`).

### Tooling (`tools/`, `handoff/`)
- `tools/build.mjs`: Bundles inline single-file `Arclight.html` (`--verify` validates determinism/sync).
- `tools/build-modular.mjs`: Bundles `dist/` w/ SHA-256 content-hashed assets, `pack-manifest.json`, SRI-enforced `sw.js`, and Cloudflare `_headers` (`--verify` validates against `src/`).
- `tools/qualify.mjs`: Runs all 11 CI/QA stages (reference hash, 120 unit tests, both builds, touch, flight tour, cinematic circuit, B04/B06, 2027 features, deep SW pack showcase, and 8 close-up renders) -> `worklog/qualification-report.json`.
- `tools/bake-pbr.py`: Offline generator for packed Scharr normal+cavity maps from raw PBR sources.
- `tools/serve.mjs`: Static dev server for `dist/` (`node tools/serve.mjs 4173`).

---

## 3. Scaling Playbooks (How to Extend Cleanly)

### A. Adding a 4th Sector (Star System + Planet + Gate Topology)
1. **Route & Physics Graph (`src/world/graph.js`)**: Append a sector object to `DEFAULT_SECTOR_DEFS` with `id`, `name`, `code`, `safeSpawn`, `celestial` lighting preset, and reciprocal `gates` links. (`compileRouteGraph` validates bidirectional gate integrity and `tests/voyage-integration.test.mjs` already tests 4-sector graph expansion.)
2. **Asteroid Lighting Fallback (`src/field.js`)**: Append matching `SECTOR_LIGHT_DEFAULTS[sectorIdx]`. Note `src/world/rocks.js` already procedurally twists asteroid belts cleanly for `sectorIndex >= 3`, and `src/field.js` accepts custom `uSector` values.
3. **3D Celestial Bodies (`src/view/planets.js`)**: Add planet/moon descriptors to `PLANET_BODIES` (`{ sectorIndex, center, surfaceRadiusM, orbitalFloorM, atmosphereColor, sunDir, rings }`), build its mesh group, and wire it into `sectorGroups`.
4. **Stations, Sites & Audio**:
   - Add sector station & 3 survey sites in `src/world/expedition.js` (`DEFAULT_EXPEDITION_DEF`) + `WORLD_DELTA_COPY` entries, then instantiate station mesh in `src/view/stations.js`.
   - Add sector synthwave chord progression in `src/audio/synthwave.js` (`SYNTHWAVE_TRACKS`) and arrival `.mp3` clip in `assets/audio/voices/` + `src/audio/voice-assets.js` + `src/audio/voice.js`.
   - Add atmosphere/dust tint entries in `src/view/atmosphere-fx.js` (`sectorDustColors`, `atmoDustColors`).

### B. Adding a New Landable Moon (Like Nacre)
1. Author an analytical heightfield module matching `src/world/nacre-terrain.js` (deterministic height `sampleHeight(ux, uy, uz)`, flat pad blending, `localToSector` / `sectorToLocal` transforms).
2. Add the landing physics controller mirroring `src/sim/nacre.js` (orbital handover radius, slope limit check, lateral velocity rejection, pad lock).
3. Build a 6-face welded cube-sphere CDLOD mesh mirroring `src/view/nacre-mesh.js` with coarse orbital index buffer (verify `< 7.5 m` global physics error and `< 0.15 m` flat pad tolerance via a test like `tests/aaa-polish.test.mjs`).

### C. Improving `ultra` / `balanced` Performance on Integrated GPUs (e.g., Intel UHD 620)
- Today `compat` runs at `~57.9 FPS` (`p95 17 ms` at `1366x768`), while `balanced` / `ultra` add HDR offscreen render targets, 5-level Kawase bloom, and full fractal planet noise (~35–42 FPS on UHD 620).
- To narrow that gap without hurting discrete GPUs:
  1. Run the Dual-Kawase bloom chain in `src/view/postfx.js` starting at **half-res** of `sceneRT` even on Ultra/Balanced (nearly invisible on soft bloom halos, cuts fragment bandwidth ~4×).
  2. Use hardware `EXT_disjoint_timer_query_webgl2` (or adaptive scale floor) in `src/scene.js` to drop internal resolution smoothly in Balanced/Ultra when a frame exceeds 18 ms.

### D. Adding Cloud Persistence, Leaderboards, Assets, or Multiplayer on Cloudflare
The Worker deployed at **`https://arclight.sahelflow.workers.dev/`** currently serves `dist/` via `env.ASSETS.fetch(request)` (`compatibility_date: 2026-12-15`, observability logs & traces active). Because `dist/` is static and framework-free, you can evolve the Worker incrementally:
1. **Huge Texture / Audio Packs (`50+ MB`)**: Attach a **Cloudflare R2** bucket (`env.ARCLIGHT_R2`) for zero-egress 4K–8K optional planet packs or lossless audio without bloating `Arclight.html` or hitting asset size caps.
2. **Global Expeditions, Time Trials, Cloud Save Sync**: Attach **Cloudflare D1** (`env.ARCLIGHT_DB`) behind `/api/voyage/*` routes in `worker.js` using `VoyageStore`'s existing versioned JSON + SHA-256 checksum schema (`src/platform/storage.js`). Notice `dist/_headers` only applies to static assets; API routes handled in `worker.js` before `env.ASSETS.fetch(request)` can return uncached JSON.
3. **Live Wingman / Shared Sector Telemetry / Co-Op**: Add a **Durable Object** (`SectorRoom`) with WebSocket hibernation keyed by sector ID (`kepler`, `vesper`, `umbra`), broadcasting lightweight `{ pos, q, vel, brake, boost }` packets at 15–20 Hz and interpolating peer ships on the client.
