# ARCLIGHT · Orbital Flight & Echo Expedition

Open **[Arclight.html](./Arclight.html)** directly in Chrome or Edge with WebGL 2 enabled for the zero-setup single-file offline release, or serve **[dist/index.html](./dist/index.html)** over localhost / HTTPS for the modular content-hashed distribution with atomic Service Worker offline caching. Sound initializes on the first keyboard or pointer interaction (**V** toggles mute).

## What’s inside

![Kepler Reach in chase view](guide/kepler.png)

- **Deterministic 120 Hz Flight & 6-DOF Control**: Fixed-timestep simulation (`120 Hz` physics with sub-tick interpolation) and unified swept segment collision solving eliminate high-speed tunneling at every display refresh rate. Fly smoothly in assisted **Coupled** mode or press **Z** for full Newtonian **Inertial Drift** with 6-DOF RCS translation (**U / O / I / K**), velocity matching (**B**), and obstacle-aware autopilot (**F**).
- **Articulated Arclight 07 & Dynamic Cockpit**: Pearl-white, hazard-orange, and carbon `Arclight 07` features GPU-hinged airbrake petals (**Space**), deployable 3-strut hydraulic landing gear (**Y**), 12 directional RCS micro-plume jets, nozzle collar thermal glow under sustained boost, and a volumetric forward searchlight (**L**). Inside Pilot View (**C** × 2), context-adaptive cockpit MFDs automatically switch between Orbital Nav, Echo Receiver, Docking Alignment, and Nacre Descent Telemetry.
- **Echo Cyberspace & 9-Site Expedition**: Press **X** to enter the depth-tested 3D Echo lidar layer. Align on signal carriers, record two spatially separated bearings (`≥ 350 m` baseline) to triangulate anomalies to sub-centimetre accuracy, inspect sites close-up, and file discoveries at sector stations to trigger persistent world changes (such as repairing Kepler’s **Silent Relay** and lighting the Meridian finale constellation). Track every discovery and export/import voyage JSON from the **Expedition Journal** (**Tab**).
- **Orbital Megastructures & Living Traffic**: Dock manually or with jerk-limited approach assist (**Enter**) at **Meridian** (Kepler Reach), **Spindle** (Vesper Drift), and rotating **Cairn** (Umbra Expanse), surrounded by deterministic scheduled couriers and tenders with conflict-free right-of-way.
- **Continuous Orbit-to-Surface Nacre Landing**: In Umbra Expanse, fly seamlessly down to the physical cratered moon **Nacre** — zero loading screens or seam cuts. Cross `1,800 m` AGL into Nacre’s rotating gravity well, deploy landing gear (**Y**), inspect Echo safe-slope (`≤ 14°`) elevation contours, touch down at **Rim Observatory** or deep inside **Shadow Basin**, and lift back off to orbit.
- **3D Holographic Star Chart**: Press **M** to orbit, pan, zoom, or flatten (**3D / Flat**) the interactive holographic star chart showing gates, stations, Echo leads, landable pads, live range/closure/ETA, and scenic vs. landable body badges.
- **3-Tier 2027 Graphics & 6-Bus Spatial Audio**: Choose **Compatibility** (default `60 FPS` on integrated Intel UHD 620), **Balanced** (selective half-res Dual-Kawase HDR bloom with zero HUD/MFD bloom), or **Ultra 2027** from Pause (**P**). Six-bus spatial Web Audio adds pressurized cockpit filtering, per-sector beds, stereo Echo homing, proximity bass, RCS foley, and optional closed captions & mono downmix.

![Live cockpit instruments](guide/cockpit.png)

## Flight reference

| Input | Function |
| --- | --- |
| **W / S** or mouse wheel | Raise or lower throttle (continue below zero for reverse) |
| **A / D** or **← / →** | Yaw |
| **↑ / ↓** | Pitch |
| **Q / E** | Roll |
| **U / O / I / K** | 6-DOF RCS lateral strafe & vertical heave |
| **Z / B** | Toggle Coupled vs. Inertial Drift / Match target velocity |
| **Shift / Space** | Boost (capacitor-managed) / Airbrakes & retro-brake |
| **X / Enter** | Toggle Echo cyberspace survey / Context action (clearance, dock, land, file) |
| **L / Y** | Toggle forward volumetric searchlight / Landing gear |
| **M / T** | Open 3D Star Chart / Cycle jump gate destination |
| **Tab** | Open Expedition Journal & Save Export / Import |
| **F / J** | Toggle obstacle-aware autopilot / Isolated 3-sector cinematic tour |
| **C / N** | Cycle Chase, Wide, and Pilot views / Toggle Photo Mode |
| **H / P / F3** | Controls overlay / Pause & Settings / Live performance telemetry |
| **V / G / R** | Mute sound / Fullscreen / Reset position in current sector |

Manual steering, throttle, boost, RCS, or braking immediately overrides autopilot and assisted docking/landing. Gamepads and touch displays work automatically.

![Vesper Drift with ring shadows and Spindle orbital dock](guide/vesper.png)

## Development & Qualification

Node.js 22+ is required for building and testing from source:

- `npm ci` installs the locked dependencies (`three`, `esbuild`, Fontsource, and Playwright dev tooling).
- `npm test` runs all 74 headless simulation, swept-collision, Echo triangulation, docking, Nacre landing, storage, audio, and holomap unit tests.
- `npm run build` compiles the standalone offline **`Arclight.html`** bundle and logs its SHA-256.
- `npm run build:modular` compiles the modular content-hashed **`dist/`** bundle with `sw.js` and `pack-manifest.json`.
- `npm run qualify` runs the full 10-gate offline + live Chrome WebGL 2 release qualification pipeline (`worklog/qualification-report.json`).
- `npm run check:flight`, `npm run check:cinematic`, and `npm run check:touch` inspect the built bundle offline in Chrome (`CHROME_CHANNEL=msedge` for Edge) without rebuilding it.
- `node handoff/probe.mjs Arclight.html 1366 768` measures full-circuit hardware frame timing.

![Umbra Expanse with continuous landable Nacre moon](guide/umbra.png)

## Credits

Earth day, night, and cloud maps, Moon, Mars, and Saturn textures are by [Solar System Scope](https://www.solarsystemscope.com/textures/), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). All worlds use fictional lighting, color grading, and procedural geometry/shaders.

Three.js uses the MIT license. Orbitron, Space Grotesk, and IBM Plex Mono are provided via Fontsource under the SIL Open Font License. Redistribution notices are included in the built HTML.

## Agent chat archive

The full professional export of the two agent windows that built this project lives in **[chat-export/](./chat-export/)**. Open [`chat-export/INDEX.html`](./chat-export/INDEX.html) for the Codex Desktop (GPT-6.3 Astra) thread and the Antigravity (Gemini 4 Neon XHigh) thread, with every photo from those chats.
