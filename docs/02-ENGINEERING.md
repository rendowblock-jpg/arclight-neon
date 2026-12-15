# What exists and what must change

## Baseline as of 14 December 2026

The current project is an offline Three.js flight experience with a procedural ship, cockpit and two active gates per sector. The original workspace is inside a parent Git repository with unrelated HTML files and no initial commit at inspection. No historical commit identifies this build. The handoff uses SHA-256 to identify the exact input. The sibling Arclight project remains untouched.

| Item | Verified observation | Interpretation |
| --- | --- | --- |
| Build | Locked install with Node 24.12.0 and npm 11.6.2. Three.js 0.170.0, esbuild 0.25.12, Playwright Core 1.56.1. Clean rebuild produced 11,003,319 bytes with the same SHA-256. | Keep the original bundle in reference/. Pin build tools and dependency lock. Upgrade libraries independently from art and physics changes. |
| Correctness | Original and separate copy both passed 19 Node tests, including all six directed routes. | Most assertions exercise Flight in isolation. The GPU scene currently participates in flight results. |
| Test hardware | Windows build 26300, i5-8350U, 16 GB RAM, Intel UHD 620, D3D11 via ANGLE. Chrome 158.0.8127.108 in headless offline mode, DPR 1. | Use for a compatibility budget. A premium GPU, a real touch device, thermals and display latency require separate evidence. |
| 1366 × 768 | Full J circuit, 2,980 frame intervals over 50.235 s, 59.32 average FPS, p95 17.0 ms, p99 18.8 ms. Worst 166.5 ms. Three intervals over 50 ms. No drawing-buffer changes. Ready check at 6,221 ms. | This is a smooth average with visible hitch risk. Trace jump, allocation and shader events before assigning causes. |
| 1920 × 1080 | Full J circuit, 2,483 intervals over 50.618 s, 49.05 average FPS, p95 34.0 ms, p99 49.9 ms. Worst 216.6 ms. 21 intervals over 50 ms. Nine changes between 1737 × 977 and full size. Ready check at 4,584 ms. | This run used dynamic scaling. It does not demonstrate sustained native 1080p60. |
| Network and errors | Both probes completed the three sector changes and recorded zero HTTP attempts or page/console errors. | Only the tour path was observed. Content packs, restart safety and offline upgrades remain untested future systems. |

These are individual local measurements from the frozen HTML, in the order shown. No thermal, cache or background-load control. The two readiness observations include local navigation and a ready flag, and should not be compared as resolution costs. The probe times browser animation callbacks. It cannot establish GPU execution time, display refresh or end-to-end input latency. Inspect the JSON under evidence/ before using these numbers.

**SHA-256 of reference/Arclight.html**

```text
16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3
```

## Source map and change order

| Current entry point | Observed constraint | Target boundary |
| --- | --- | --- |
| src/main.js · frame, bind, directTour | Frame-dependent subdivision, global input and pause state, tour modifies the primary flight object. | Lifecycle coordinator, tick clock, timestamped commands, isolated tour snapshot, settings and input adapters. |
| src/flight.js · Flight, routes, dest | Mutable Three vectors, two targets, destination via modulo three, midpoint reset, direct audio cues. | Purely simulated state, typed event stream, explicit exit records and a transaction for travel. Three math is acceptable inside the core. |
| src/field.js · createField | Mesh creation, random layout, render instancing and collision response share one closure. The RNG lives in sky code. | Shared seed and data-only obstacle catalog, physics broad phase, disposable visuals and a separate particle pool. |
| src/scene.js · createScene, draw | Constructs every gate, ship, cockpit and sky at boot. Draw calls the mutating field. Fixed near and far span 1–250,000. | View of immutable snapshots, local origin adapter, pass budget, disposable sector resources and measured quality tiers. |
| src/sky.js · createSky, surface | Seven textures loaded together and bodies defined by angles. No physical surface frame. | Explicit body records, per-sector texture residency and an actual near-field moon geometry path. |
| src/ship.js, gate.js, cockpit.js | Original procedural materials and custom shader logic. | Preserve silhouettes and livery. Expose anchors for gear, thruster origin, camera, dock and effects. Build a material test scene before substitutions. |
| src/hud.js, src/main.js · showMap | Marker, radar and map assume two destinations. Position can overlap controls or become stale during map edits. | Shared navigation solution, viewport exclusions, semantic UI state and focus-safe commands. |
| src/audio.js · FlightAudio | Reactive Web Audio with audio clock and user gesture unlock. | Cue consumer with sequence deduplication, distinct buses, caption parity, suspension and output diagnostics. |
| tools/build.mjs, preview.mjs, tour.mjs | Preview imports a build as a side effect, captures screenshots and checks some functional state. | Explicit build command, test an immutable artifact by hash, wait on state transitions, compare approved frames and fail on shader errors. |

## Decisions to implement

**01 · Protect the working experience.** Keep reference/ immutable. Keep the existing single HTML available as Classic. Build the expanded edition beside it from the same source while compatible. Once it needs larger packs, separate the build outputs and serve the new edition from a static HTTPS origin with local offline support and save export. A clean installation should present the first flyable region without waiting on all systems. No identity service, paid service, server simulation or analytics is necessary for the proposed first release.

**02 · Keep WebGL 2 as the first shipping renderer.** Existing code uses GLSL ShaderMaterial and custom shader modification. The [Three.js migration guide](https://threejs.org/manual/pages/webgpurenderer) describes a material and post-processing port for WebGPURenderer. Treat that as a separately benchmarked option. Compare identical cameras, lighting, content, and frame budgets. A native-engine study becomes useful only if a measured constraint survives two focused optimizations or a future platform requires it. Cost that study against porting flight tests, shaders, control feel, save compatibility and distribution. Do not rewrite flight and rendering together.

**03 · Separate the model from the lens.** Start with the existing JS and pure modules. Type new public data contracts with JSDoc and a pinned checkJs or TypeScript check in CI. Introduce strict TypeScript incrementally at schema, simulation and persistence boundaries. Move a module only with its tests. Avoid a new UI framework, ECS package or worker requirement until a profile or workflow justifies it.

```text
Keyboard / touch / pad → action map → timestamped commands → 120 Hz simulation
                                   validated world data ↗        │
            chunk generation → versioned ready queue ─────────────┤
                                     previous + current snapshots│
                                     ├─ interpolation → scene + camera
                                     ├─ coherent navigation → HUD + cockpit
                                     └─ ordered events → sound, log, checkpoints
```

Suggested modules are future paths. Use src/sim for clock, motion, contacts, world queries and navigation. Use src/world for catalogs, coordinates, deterministic generation and streaming. Use src/view for renderer adapters, passes and display models. Use src/platform for input, lifecycle, storage, audio and diagnostics. Keep content under content/ and keep the app composition root small. Simulation imports math and validated data only. No DOM, audio, texture, Date or draw dependency. Workers may prepare static geometry. Only simulation assigns authoritative entities, accepts a landing or awards a discovery.

**04 · Publish one navigation solution per tick.** Use a stable target ID, frame ID, local direction, range in metres, signed closure in m/s, heading, pitch, relative bearing, time-to-go estimate or explicit unknown, uncertainty and cause of blocked guidance. Derive all duplicate instruments from that snapshot. Compute projection against the interpolated camera only once per frame. Audio reads events keyed by voyage, tick and sequence. Ensure UI cannot advance simulation during a pause.

**05 · Choose continuity over scale claims.** Cover the three sectors deeply. Use measured distances, streamed local cells and one physical landing body. A visual planet, travel link, station and terrain surface have different capabilities. Encode them and show them in the map. No automatic landing promise follows from a high-resolution texture. The first technical test should include a horizon and a terrain contact at the same location.

**06 · Make failure recoverable.** Missing cosmetic data uses a labelled, safe visual fallback. Missing physical data denies the approach, holds outside the unloaded region, preserves the last safe checkpoint and explains retry or return. Never fly through missing collision. Configure global handling of context loss, out-of-memory degradation, blocked storage, time discontinuities, interrupted imports and interrupted content activation. Every failure needs a deterministic test.

## Interfaces and invariants

| Contract | Minimum shape | Enforced by |
| --- | --- | --- |
| Command | Tick, device-neutral action, value or vector, press/release, input sequence | Replay tests at varied refresh rates and focus loss |
| Step | Prior state, ordered commands, world snapshot, fixed dt → next state and events | Headless sim, no rendering dependency, finite values |
| Entity pose | Stable ID, parent frame, double position in m, quaternion, velocity in m/s, tick | Round-trip transform tests at sector edge and centimetre distances |
| Event | Run ID, tick, ordinal, kind, subject ID, payload version | Consumers deduplicate, no replayed audio or duplicated awards |
| Chunk job | Sector ID, cell key, LOD, epoch, generator and content version, seed | Stale results discarded. Collision readiness checked before entry |
| Checkpoint | Schema and content versions, revision, stable anchor, vessel, discovery and world deltas, integrity hash | Restore after reload, migration and stale writer tests |

## Reproducing the evidence

In the supplied project root use a clean install only before initial work. Use fresh output paths for new reports.

```powershell
node handoff/verify.mjs
npm ci
npm test
npm run build
Get-FileHash -LiteralPath .\Arclight.html
node handoff/repro.mjs
node handoff/probe.mjs reference/Arclight.html 1366 768
node handoff/probe.mjs reference/Arclight.html 1920 1080
```

After changing production code the candidate hash is expected to change. Keep reference/ and evidence/ immutable. Record candidate tests separately. The handoff probe assumes the current UI contract and a three-stop tour. Maintain an equivalent adapter when that interface changes.
