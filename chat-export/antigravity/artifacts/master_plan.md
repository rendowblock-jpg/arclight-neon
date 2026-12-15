# ARCLIGHT-NEON · Peak 2027 Master Blueprint & Execution Plan

> [!IMPORTANT]
> **Handoff Status Update (20:33:59 local):** Codex (**GPT-6.3 Astra**) has finished its session (`task_complete`) after hitting its usage cap. `Arclight-Neon` is now unlocked and ready for full takeover by **Gemini 4 Neon (XHigh)** in Antigravity.

---

## 1. Complete Handoff Inventory & Live State Audit

Codex successfully froze the byte-verified baseline (`reference/Arclight.html`, `11,003,319` bytes, SHA-256 `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3`), proved the collision/frame-pacing defects empirically, and wrote most of the handoff before hitting its usage limit right as its `render_audit` and `systems_audit` subagents errored out.

| Category | Delivered by Astra | Missing / Stopped at Usage Cap |
| --- | --- | --- |
| **Entry & Runbooks** | [NEON.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/NEON.md), [START-HERE.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/START-HERE.md), [SESSION.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/SESSION.md) | `handoff/manifest.json` (needed by `verify.mjs`), `handoff/reader-template.html` → `PLAN.html` |
| **Specifications** | [01-VISION.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/docs/01-VISION.md), [02-ENGINEERING.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/docs/02-ENGINEERING.md), [05-CONTENT.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/docs/05-CONTENT.md), [06-QUALITY.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/docs/06-QUALITY.md), [07-PRODUCTION.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/docs/07-PRODUCTION.md), [08-FIRST-CHANGE.md](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/docs/08-FIRST-CHANGE.md) | **`docs/03-SIMULATION.md`** *(Flight, physics, controls, docking, surface frames)* and **`docs/04-GRAPHICS.md`** *(Visual target, PBR/HDR/shaders, Echo rendering, Nacre terrain, pass budgets)* |
| **Data & Verification** | [backlog.json](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/backlog.json) (42 tasks), [expedition.json](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/expedition.json), [repro.mjs](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/repro.mjs), [probe.mjs](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/probe.mjs), [verify.mjs](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/verify.mjs), [reader.py](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/handoff/reader.py), `evidence/*.json` | Decoupled `tools/preview.mjs` (still imports `tools/build.mjs`), GPU/CPU pass profiler, visual diff harness |

---

## 2. Ruthless Gap Audit — Closing Every Blind Spot Beyond Astra's Plan

Astra built a clean prototype and an honest engineering skeleton, **but** both the existing codebase and Astra's 42-ticket plan leave major experiential ceilings on the table. Closing every single one of these gaps is what transforms a strong WebGL demo into a **jaw-dropping 2027 flagship spacecraft & cyberspace simulator**:

### Gap A · Flight Physics & Movement Depth ([flight.js](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/src/flight.js), [field.js](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/src/field.js))
- **Current ceiling**: Velocity rigidly lerps onto the ship's nose (`vel.lerp(fwd * desired, ...)`). There is no true inertial drift, no 6-DOF translational RCS thrusters (strafe/vertical), no target velocity matching, no visible RCS jet puffs, no rotational torque on glancing impacts, no compound station/bay colliders, and no gravity/suspension/surface contact physics. Asteroid collision runs inside `scene.draw()` and tunnels at 20 Hz.
- **Peak 2027 Closure**:
  - **Pure 120 Hz fixed-timestep simulation** with sub-tick render interpolation and zero render-to-sim feedback.
  - **Dual-Mode 6-DOF Flight Model**:
    - *Coupled / Assisted Mode (Default)*: Effortless, ultra-smooth tactile flight preserving the exact original handling curve, plus fine translational strafe/vertical RCS (`I/J/K/L` or rebindable `R/F` + lateral, gamepad bumpers/second stick) and **Target Velocity Match** (`B` / hold).
    - *Decoupled / Inertial Drift Mode (`Z` toggle)*: True Newtonian momentum preservation — swing the nose 90° while sliding sideways past a station truss or sweeping an Echo triangulation orbit around `Silent Relay`!
  - **Continuous Swept Collision Engine**: Exact segment-vs-sphere (asteroids), swept capsule-vs-OBB/cylinder (station trusses, docking bay walls, gate torus rims), and swept hull/gear-vs-heightfield (Nacre terrain). Glancing impacts produce tangential scrape sparks, subtle angular impulse torque, and directional shield/hull ripple instead of crude dead-stops.
  - **Jerk-Limited S-Curve Autopilot & Approach Assist**: Predictive obstacle avoidance around asteroids and station arms, smooth spline docking corridor alignment, and optional auto-hover/auto-touchdown assist for Nacre.
  - **Planetary Gravity & Landing Gear Physics**: Continuous radial gravity well around Nacre, local vertical horizon blending below orbital handover altitude, 3-strut damped spring-mass landing gear compression, slope rejection (max safe slope `14°`), ground friction, and dust plume thrust interaction below 35 m AGL.

### Gap B · Camera Cinematography & Visceral Sense of Speed/Weight ([scene.js](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/src/scene.js))
- **Current ceiling**: Fixed-offset chase camera with a hardcoded sine bob (`Math.sin(time * 0.85) * 0.115`). No G-force lag, no velocity framing, no cockpit head physics, no docking/landing belly view, no photo mode.
- **Peak 2027 Closure**:
  - **Spring-Damped Dynamic Chase Rig**: The ship physically leads turns, dips slightly under pitch/roll, compresses into frame during boost ignition before pulling back with an expressive FOV ramp, and catches specular highlights across the wings as it banks.
  - **Cockpit Head-Inertia & Look-Into-Turn**: Subtle G-force head shift (boost presses back toward the seat revealing more of the MFDs; braking leans slightly forward; hard bank tilts gaze toward the apex of the turn; touchdown compresses the view). Respects Reduced-Motion mode cleanly.
  - **5 Purpose-Built Camera Modes**: Dynamic Chase (`C`), Wide Hero, 3D Diegetic Cockpit (with canopy freelook), **Docking / Landing Belly Cam** (auto-offered or toggleable near berths/surface), and **Clean Orbital Photo Mode** (HUD hidden, free orbit, focal-length control).
  - **Spatial Speed & Proximity Cues**: Velocity-aligned micro-dust motes illuminated by local sun/station lights, nacelle wake ribbons in dense dust/ice rings, and subtle slipstream camera tremor + bass resonance when skimming within 40 m of an asteroid or megastructure.

### Gap C · Graphics, Unified Lighting, Shaders & Zero-Hitch Tiers ([sky.js](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/src/sky.js), [ship.js](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/src/ship.js), [gate.js](file:///C:/Users/DMR/Documents/ChatGPT/New%20project/Arclight-Neon/src/gate.js))
- **Current ceiling**: Disconnected hardcoded sun directions across 4 shaders (`sky.js`, `scene.js`, `field.js`, `ship.js`), `MeshPhongMaterial` shading, no HDR tone mapping, no selective bloom, 166–216 ms hitches during tours, and 9 resolution resizes at 1080p.
- **Peak 2027 Closure**:
  - **Single Celestial Light Rig per Sector**: One authoritative Sun vector/color + **Dynamic Planet-Bounce IBL** (procedural dual-hemisphere / PMREM environment map per sector so Kepler bathes the ship's underside in ocean-blue planetshine, Vesper in warm golden ring-light, and Umbra in crimson desert bounce) + **real eclipse shadow attenuation** behind planets, moons, and massive station structures!
  - **Linear HDR + AgX / ACES Filmic Tone Mapping + Selective Half-Res Dual-Kawase Bloom**: Emissives > `1.0` (ion plasma cores, shock diamonds, gate superconducting rails, beacon flares, Echo nodes) get silky optical bloom with Karis anti-firefly filtering — while cockpit screens and HUD typography stay razor-sharp with zero bleed.
  - **Physically Based Surface Craft**: Upgrade `Arclight 07` to calibrated PBR micro-roughness/metalness + procedural micro-normal seams, anisotropic titanium collars that subtly glow cherry-amber under sustained boost heat, articulated **airbrakes** (flare open on `Space`), **deployable landing gear**, **12 firing RCS thruster micro-plumes**, volumetric **shock-diamond ion exhausts**, and a **forward volumetric searchlight cone** for dark station interiors and Nacre's Shadow Basin.
  - **Astronomical Upgrades**:
    - *Kepler*: Multi-layer parallax clouds with cloud-top self-shadowing, sharper Rayleigh/Mie limb scattering, crisp urban cluster twinkling, subtle polar twilight aurora.
    - *Vesper*: **Analytic planet-on-ring eclipse shadow + ring-on-planet cast shadow**, plus near-field tumbling crystalline ice ringlets catching rim light around `Spindle` and `Shepherd Gap`.
    - *Umbra & Nacre*: Continuous orbital-to-ground **CDLOD spherical quadtree terrain** (shared analytical multi-octave crater + canyon heightfield between GPU displacement and CPU/worker swept collision), triplanar regolith micro-normals, horizon-matched atmospheric dust/rim scatter, and instanced near-surface boulders around pads.
  - **Zero-Hitch 3-Tier Scalability**:
    - *Tier 1 — Compatibility (Intel UHD 620 Target)*: Guaranteed `1366×768 @ 60 FPS` (`p95 <= 17 ms`), zero resolution oscillation (hysteresis band + 3 s cooldown), half-res or fast additive bloom, lean draw calls (`<= 80` per frame).
    - *Tier 2 — Balanced (Mid-range iGPU / Laptop dGPU)*: Native `1080p @ 60 FPS`, full Dual-Kawase HDR bloom, higher CDLOD terrain density, volumetric light shafts.
    - *Tier 3 — Ultra 2027 (Desktop dGPU / High-End Silicon)*: High-DPR sharp rendering, high-sample atmospheric/ring scatter, dense near-field ice/dust volumes, full PBR reflections & shadow cascades.
  - **Stall Elimination**: `renderer.compileAsync()` shader warm-up on boot, zero per-frame object/vector allocations, pooled particle/streak buffers, Web Worker chunk generation, and explicit GPU resource disposal on sector transitions.

### Gap D · The "Echo" Cyberspace World Layer — Making It Iconic
- **Current ceiling**: Only described abstractly in `01-VISION.md` — zero shader/visual/interaction architecture exists yet.
- **Peak 2027 Closure**:
  - **3D Lidar / EM Scan Wave (`X`)**: Expanding world-space spherical scan shell sweeps outward across asteroids, stations, and Nacre's terrain, tracing razor-fine cyan/amber structural edge lines and elevation contours over real depth-tested geometry.
  - **Tangible Spatial Triangulation**: Recording Bearing #1 drops a persistent 3D calibrated ray anchored at your exact ship coordinates in world space. As you fly laterally (`>= 350 m` baseline, `12–155°` ray angle), a live glowing amber parallax arc and shrinking 3D uncertainty ellipsoid visibly collapse onto the hidden signal source.
  - **Real Occlusion & Temporal Ribbons**: Depth-tested historical flight trails with floating timestamp markers pass cleanly behind rocks and hulls.
  - **Shadow-Basin Cyber-Navigation**: Inside Nacre's pitch-black canyon, Echo projects a real-time **topographic contour mesh + safe-landing slope heatmap** directly onto the terrain so the pilot flies and lands purely on cyberspace telemetry!

### Gap E · Living Megastructures, Traffic, Cockpit & 3D Holomap
- **Stations with Monumental Scale**: `Meridian` (open truss observatory + counter-rotating instrument ring), `Spindle` (ice-ring suspended dock), and `Cairn` (low-orbit descent depot over Nacre) — each featuring multi-LOD silhouettes, 15 m wing-envelope illuminated docking bays, sequential approach rabbit lights, holographic alignment chevrons, docking clamps, maintenance drones, and readable serial markings.
- **Scheduled Living Traffic**: Outbound couriers and arriving tenders with analytic distant trajectories, near-field physical hulls, nav-light trails, bay reservation right-of-way, radio clearance captions, and persistent reactions to your repairs.
- **Context-Adaptive 3D Cockpit MFDs**: Automatically switch cleanly between *Cruise*, *Echo Survey* (signal lock waveform + baseline angle), *Docking Approach* (3-axis X/Y/roll alignment + signed closure rate), and *Nacre Descent* (AGL radar altimeter, sink rate, local terrain slope, 3-point gear contact footprint).
- **Interactive 3D Tactical Star Chart (`M`)**: True rotatable 3D holomap (with one-click flat accessibility view) showing routes, stations, Echo leads, recorded bearing rays, traffic tracks, Nacre pads, ETA, relative velocity, and clear `Scenic Body` vs `Landable Body` classification.

### Gap F · Spatial Audio, Input Mastery & Production Resilience
- **6-Bus Procedural Spatial Audio**: Distinct buses for Engine/Plasma, Hull/RCS/Gear Foley, Echo Stereo/HRTF Homing Receiver, Adaptive Per-Sector Music Stems, Alerts/Comms, and UI — featuring pressurized cockpit acoustic filtering vs external telemetry, asteroid flyby bass whoosh, warning ducking, full caption parity, and clean `AudioContext` recovery.
- **Universal Zero-Friction Controls**: Action-mapped remapping (AZERTY/QWERTY layout-aware), Mouse Virtual-Stick + Direct Pitch/Yaw toggle + Right-drag freelook, full **Gamepad / HOTAS** curves & vibration haptics, refined Touch flight deck, zero latched inputs on blur/modal/unplug.
- **Bulletproof Production Backbone**: Strict `src/sim` / `src/world` / `src/view` / `src/platform` / `content/` separation, JSDoc + pinned TypeScript `checkJs` contract verification, transactional IndexedDB saves (`arclight.voyage` v1, revision locking, 2-generation recovery, crash-safe jump/dock intents, validated 4 MiB import/export), Service Worker hash-verified packs, and permanent preservation of standalone offline Classic `Arclight.html`.

---

## 3. Target System Architecture

```mermaid
flowchart TD
    IN["Input Layer (KB / Mouse / Gamepad / Touch)"] --> ACT["Action Mapper & Session Focus Guard"]
    ACT --> CMD["Timestamped Command Queue"]

    DATA["Validated Content & Asset Packs (content/)"] --> WORLD["World & Streaming Engine (src/world)"]
    WORLD -->|"Floating Origin + Hierarchical Frames + CDLOD Chunks"| SIM["Pure 120 Hz Deterministic Sim (src/sim)"]
    CMD --> SIM

    SIM -->|"Swept Contacts + 6-DOF Flight + Echo Triangulation + Docking/Nacre"| SNAP["Immutable Tick Snapshots (Prev + Curr) + Single Nav Solution"]
    SIM -->|"Ordered Typed Events (RunID, Tick, Seq)"| BUS["Event Dispatcher"]

    SNAP -->|"Sub-Tick Interpolation"| VIEW["Tiered WebGL2 PBR/HDR Renderer (src/view)"]
    VIEW --> SKY["Unified Celestial Sky + Planet Bounce IBL + Ring Shadows"]
    VIEW --> HERO["Arclight 07 + Articulated Gear/RCS + Stations + Nacre CDLOD"]
    VIEW --> ECHO["Depth-Tested Echo Cyberspace Shader Layer"]
    VIEW --> POST["Selective Dual-Kawase HDR Bloom + AgX/ACES"]

    SNAP --> UI["Coherent 3D Cockpit MFDs + HUD + 3D Holomap"]
    BUS --> AUDIO["6-Bus Spatial Web Audio + Captions (src/platform)"]
    BUS --> SAVE["Transactional IndexedDB + 4 MiB Export (src/platform)"]
```

---

## 4. The Enhanced Master Self-Directive (Prompt-to-Self)

> **MASTER DIRECTIVE FOR GEMINI 4 NEON (XHIGH) — ARCLIGHT-NEON**
>
> Take full ownership of `C:\Users\DMR\Documents\ChatGPT\New project\Arclight-Neon` as Principal Engine Architect, Technical Art Director, and Lead Gameplay Engineer.
>
> **Non-Negotiable Preservation Invariants:**
> 1. Never modify `reference/Arclight.html`, `evidence/*`, or the sibling `Arclight/` folder. Classic `reference/Arclight.html` remains SHA-256 identical.
> 2. Preserve and elevate what makes the opening magical: instant launch at the controls into the Kepler sunrise, the iconic `Arclight 07` pearl-white/orange/carbon silhouette, crisp amber/cyan instrument hierarchy, effortless assisted flight (`F`), isolated `J` showcase tour, and zero-friction controls.
> 3. Every milestone must build cleanly, run offline, pass automated headless + browser tests, and pass real visual screenshot inspection in Chrome/Edge WebGL2 before advancing.
>
> **Engineering & Craft Standard (Zero Compromises):**
> - **Simulation (`src/sim`)**: 100% pure, headless, deterministic **120 Hz** fixed-timestep physics with zero DOM/WebGL imports. Continuous swept collisions (asteroids, gate rims, station trusses/bays, Nacre heightfield). Coupled + Decoupled 6-DOF flight with RCS strafe/hover, velocity matching, jerk-limited autopilot/docking splines, and Nacre gravity/gear/slope physics. One authoritative per-tick navigation solution driving every instrument.
> - **World & Scale (`src/world`)**: Explicit validated DAG route graph (zero modulo routing), floating-origin rebasing, hierarchical rotating reference frames (`sector → station/moon → pad`), Web Worker chunk streaming with epoch cancellation, and unified analytical CDLOD spherical terrain for Nacre.
> - **Graphics (`src/view`)**: Unified per-sector celestial light rig + dynamic planet-bounce IBL + eclipse shadows. Linear HDR + ACES/AgX tone mapping + selective half-res Dual-Kawase bloom (never blooming HUD text). PBR-upgraded `Arclight 07` with articulated airbrakes, landing gear, 12 firing RCS plumes, shock-diamond exhausts, and volumetric searchlight. Depth-tested **Echo** cyberspace lidar wave, 3D bearing rays, uncertainty ellipsoid, temporal ribbons, and dark-canyon topographic wireframe. Explicit 3-tier scalability (`Compatibility` locked to UHD 620 `1366×768 @ 60 FPS` p95 `<= 17 ms`, `Balanced`, `Ultra 2027`), `compileAsync` zero-hitch warm-up, and hysteresis-locked dynamic resolution.
> - **Experience (`src/platform`, UI, Audio)**: Context-adaptive 3D cockpit MFDs (Cruise / Echo / Docking / Descent), rotatable 3D holographic star chart with flat accessibility mode, spring-damped dynamic chase camera + cockpit head-inertia + docking/belly cam + photo mode, 6-bus spatial Web Audio with cockpit acoustic filtering and full caption parity, full KB/Mouse/Gamepad/Touch remapping, and crash-safe transactional IndexedDB saves with validated 4 MiB JSON import/export and offline Service Worker packs.
> - **Honest Evidence Discipline**: Never fake metrics or unverified hardware claims. Measure every sprint on the real local i5-8350U / Intel UHD 620 hardware, capture before/after screenshots for every visual change, maintain `handoff/SESSION.md` worklogs, and never ship regressions.

---

## 5. Practical 6-Sprint Execution Roadmap (Closing All 42 Tickets + Peak Upgrades)

Every sprint produces a **playable, tested, visually inspected, hash-tracked build** and retires the highest risk before expanding scope.

### Sprint 0 · Complete the Handoff & Lock the Qualification Harness *(Tickets A01–A04)*
- Author the missing `docs/03-SIMULATION.md` and `docs/04-GRAPHICS.md` (codifying our elevated Peak-2027 physics, camera, PBR/HDR/bloom, Echo, and Nacre CDLOD specs), plus `handoff/manifest.json` and `handoff/reader-template.html` → `PLAN.html` so `node handoff/verify.mjs` passes 100%.
- Separate `tools/build.mjs` from `tools/preview.mjs` (pass immutable artifact path + verify hash before/after QA), add shader-error failure checks, deterministic test discovery on Windows (`tests/*.test.mjs`), and record clean 6-route baseline traces.
- **Gate**: `verify.mjs` green, 19/19 legacy tests pass, `collision.json` tunneling bug formalized in `tests/contacts.test.mjs`, candidate hash cleanly separated from immutable `reference/Arclight.html`.

### Sprint 1 · Deterministic 120 Hz Core, 6-DOF Movement & Living Flight Feel *(Tickets B01–B06)*
- Extract deterministic seeded rock catalog (`src/world/rocks.js`) and pure swept contact solver (`src/sim/contacts.js`) — make `scene.draw()` strictly read-only. Prove 20 Hz, 120 Hz, and headless runs return identical swept impacts.
- Install the **120 Hz fixed-timestep accumulator** (`src/sim/clock.js`) with sub-tick render interpolation, explicit session/focus/action isolation (zero stuck keys, isolated `J` tour), and compiled explicit DAG route graph (`src/world/graph.js`) replacing `(sector + i + 1) % 3`.
- Implement **Peak Flight Feel**: 6-DOF translational RCS thrusters, Coupled/Decoupled drift toggle, Target Velocity Match, Prograde/Retrograde velocity vector HUD, jerk-limited obstacle-avoiding autopilot, **spring-damped dynamic chase camera**, and **cockpit head-inertia**.
- **Gate**: Replay determinism matches across 20/30/60/90/120/144 Hz and headless; all 6 routes + `J` tour + touch/focus/blur tests pass; `1366×768` stays `>= 59 FPS`.

### Sprint 2 · Vertical Slice: Kepler *"Missing Return"*, Echo Cyberspace & Meridian Docking *(Tickets C01–C06)*
- Build **Echo Cyberspace (`X`)**: expanding 3D lidar scan wave, depth-tested 3D bearing rays anchored at ship sample origins, live parallax baseline/ray-angle solver (`>= 350 m`, `12–155°`, skew-ray midpoint solved to `< 1 cm` with real obstacle occlusion), shrinking uncertainty ellipsoid, and 45° close-orbit inspection around `Silent Relay`.
- Build **Meridian Station**: multi-LOD open-truss observatory with counter-rotating instrument ring, 15 m illuminated docking berth, OBB/capsule colliders, docking clearance + approach guidance HUD + context-adaptive docking MFD, manual & assisted capture, safe abort, and clean undocking.
- Implement **Transactional IndexedDB Saves** (`arclight.voyage` v1): revision locking, 2-generation rollback, crash-safe transit/dock intents, validated 4 MiB JSON import/export, plus persistent world state (repaired relay beacon, charted Vesper lead, outbound courier).
- **Gate**: Fresh profile completes detect → triangulate → inspect → dock → transmit → quit → reload → undock with zero duplicate receipts and persistent world changes.

### Sprint 3 · Peak 2027 Graphics Pipeline, Hero Detail & Continuous Nacre Landing Prototype *(Tickets D01–D07 — Main Scale Gate)*
- Add GPU/CPU pass profiler, `compileAsync` shader pre-warm, hysteresis-locked dynamic resolution (eliminating the 9-resize 1080p thrashing), and explicit **Compatibility / Balanced / Ultra 2027** presets.
- Unify **Celestial Light Rig + Planet-Bounce IBL + Eclipse Shadows** across all shaders; upgrade to **Linear HDR + ACES/AgX + Selective Half-Res Dual-Kawase Bloom**; add Vesper ring shadows + Kepler dual-layer clouds/aurora.
- Upgrade **Arclight 07 Hero Craft**: calibrated PBR weathering, articulated airbrakes, deployable landing gear, 12 firing RCS micro-plumes, volumetric shock-diamond exhausts, nozzle thermal glow, and volumetric forward searchlight.
- Implement **Floating-Origin Streaming + Hierarchical Rotating Frames** (`src/world/frames.js`, Web Worker chunks) and **Continuous Orbit-to-Surface Nacre Prototype**: unified analytical **CDLOD spherical quadtree terrain** (identical GPU + CPU collision), radial gravity, gear spring-damper touchdown, slope/AGL descent MFD, thruster dust, and seamless ascent back to orbit!
- Build the modular offline **Service Worker + Hash-Verified Pack Pipeline** alongside Classic standalone `Arclight.html`.
- **Gate (`D07`)**: Side-by-side reference comparisons pass, UHD 620 Compatibility tier holds `1366×768 @ 60 FPS` (`p95 <= 17 ms`, zero repeatable `> 100 ms` stalls), and one unbroken orbit → touchdown → relaunch pass on Nacre succeeds with zero seams or missing collision.

### Sprint 4 · Three Living Sectors, All 9 Discoveries & The Meridian Finale *(Tickets E01–E07)*
- **Living Routes & Stations**: Scheduled couriers & tenders with right-of-way and nav trails; finish `Meridian`, `Spindle` (ice-stream dock), and `Cairn` (Nacre orbital descent depot) with distinct silhouettes and approach lighting.
- **Complete All 9 Discoveries**:
  - *Kepler Reach*: `Silent Relay`, `Mirror Orchard` (moving false-return drift challenge), `Nightline Array` (station-shadow revisit).
  - *Vesper Drift*: `Shepherd Gap` (timed ice-ring passage), `Glass Wake` (reflected courier trails), `Long Shadow` (rotating slab lee receiver) + crystalline near-field ice ringlets.
  - *Umbra Expanse & Nacre*: `Dust Choir` (dust-vs-ground echo separation), `Rim Observatory` (full Nacre touchdown & ground-level survey), `Shadow Basin` (dark canyon flight navigated via Echo topographic wireframe + reflection triangulation).
- **Interactive 3D Holographic Star Chart (`M`)** with flat accessibility toggle + **Meridian Finale**: bounded 5 Hz recorded flight ribbon replayed live across the present sky (both 3-receipt main ending and 9-receipt alternate track, plus migration fallback).
- **Gate**: All 6 directed routes, 3 stations, 9 discoveries, full Nacre descent/ascent, and both finale tracks play cleanly end-to-end without dev tools.

### Sprint 5 · Polish, 6-Bus Spatial Audio, Accessibility & RC Qualification *(Tickets F01–F05, G01–G04)*
- Full **6-Bus Spatial Web Audio** mix (pressurized cockpit vs external perspective, HRTF Echo homing, sector-unique adaptive stems, flyby bass, warning ducking, device hot-plug recovery) + complete visual caption parity.
- Complete **Input & Accessibility Suite**: AZERTY/QWERTY-aware remapping, Gamepad/HOTAS curves + haptics, high-contrast/large-type/reduced-motion modes, keyboard-only modal navigation, and verified mobile touch flight deck.
- **Qualification & Recovery Drills**: Save corruption/quota/multi-tab/migration fault injection, offline Service Worker eviction & rollback rehearsal, extended stability soak test, refreshed illustrated flight guide + screenshots, and immutable SHA-256 release candidate manifest.
- **Gate**: Two identical clean builds verified against exact artifact hashes, zero release blockers, complete evidence pack ready for explicit owner sign-off.

---

## 6. Key Decisions Before Sprint 0 Begins

1. **Workspace Ownership**: Set `C:\Users\DMR\Documents\ChatGPT\New project\Arclight-Neon` as the active working folder (keeping sibling `Arclight/` and `reference/Arclight.html` untouched).
2. **Classic Compatibility**: Keep `Arclight.html` (single-file offline bundle) working alongside the expanded modular HTTPS/localhost + Service Worker edition during Sprints 0–2, splitting modular asset packs cleanly in Sprint 3 when Nacre + station assets scale up.
3. **Execution Cadence**: Start immediately with **Sprint 0 + Sprint 1** (completing the missing handoff chapters/manifest, fixing swept collisions, installing the 120 Hz deterministic core, 6-DOF drift/RCS, and dynamic camera) so you can fly an immediately superior, rock-solid build before we layer on Echo, Meridian, PBR/HDR/Bloom, and Nacre.
