# Arclight · Low-orbit cloud handoff

**[Start with the unfinished candidate](handoff/NEON-LOW-ORBIT.md)** · [Checks and open issues](worklog/2026-12-18-low-orbit.md) · [Review frames](handoff/orbit/README.md)

Use the branch containing code commit `17c0073`. The main-only instructions below describe the earlier workflow.

## Previous main checkpoint

[Earlier flight build · G Coin, close orbits and touch navigation](worklog/2026-12-18-flight-depth.md) · [Play guide](guide/FLIGHT.md)

[Previous Cloudflare release · solar exchanges, companion worlds and rebuilt gate transit](worklog/2026-12-17-solar.md)

**[Two-thumb flight and gate transit · implementation and checks](worklog/2026-12-17-transit.md)** · [Startup and verification](START-HERE.md) · [Measured baseline](worklog/2026-12-17-flight-review.md)

[Fly the new controls and cross a gate](guide/FLIGHT.md). [Resume engineering](handoff/START-HERE.txt). The earlier draft patches are historical.

**Start here for development** · [Creative direction, engineering priorities and acceptance criteria](docs/09-FLIGHT-DIRECTION.md) · [Cloud return report](handoff/ASTRA-RETURN-SUPER-REPORT.md)

Play live on Cloudflare Workers at **[arclight.sahelflow.workers.dev](https://arclight.sahelflow.workers.dev/)**, open **[Arclight.html](./Arclight.html)** directly in Chrome or Edge with WebGL 2 enabled for the zero-setup single-file offline release, or serve **[dist/index.html](./dist/index.html)** over localhost / HTTPS for the modular content-hashed distribution with atomic Service Worker offline caching. Sound initializes on the first keyboard or pointer interaction (**V** toggles mute).

## First flight

**Five-ship build** · Open the standalone file or serve this branch locally for the fleet. Press **F2** or choose **Pause → Fleet hangar**, inspect a craft and select **Fly**. The Valkyrie slot also holds the earlier Mk IV. The [Blender workshop](tools/fleet/README.md) covers geometry production, packaging and checks.

[Open the illustrated flight guide](guide/FLIGHT.md) for a complete trip to Nacre and back. For automatic recovery, run `node tools/serve.mjs` and open [the local game](http://127.0.0.1:4173/). The standalone file keeps checkpoints in memory for that session. Export your voyage from the journal before closing that version.

![Kepler Reach in chase view](guide/kepler.png)

- Use **M** to chart a route. Choose **Set Target** to navigate yourself or **Engage Autopilot** for a guided approach. A cross-sector course first brings you to the destination sector.
- Use **C** twice for cockpit instruments. Hold **Space** to brake. Use **Z** for inertial flight and **B** to match velocity.
- Use **Tab** to find the nine survey sites. **X** activates Echo. Look for a second bearing at least 350 m across the first line of sight, then approach the source for inspection. Rim Observatory also accepts a two-second observation while landed.
- Use **P** for graphics, resolution and sound. **Compat** with **Adaptive** resolution is the starting point on Intel UHD 620. **F3** displays the active internal resolution and frame intervals. Higher graphics settings add surface detail and bloom.
- **Audio mixer** adjusts music, voice and alerts, engines, mechanics, Echo and interface sounds. **Flight voice** switches spoken guidance off independently. Captions and mono audio are available.

![Live cockpit instruments](guide/cockpit.png)

## Flight reference

| Input | Function |
| --- | --- |
| **F2** | Open or close the 3D fleet hangar |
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

## Development, Scaling & Qualification

- [PR 7 return report](handoff/ASTRA-RETURN-SUPER-REPORT.md) and [earlier cloud plan](handoff/CLOUD-SUPER-HANDOFF.md) preserve prior decisions.
- **[AGENTS.md](./AGENTS.md)** — Authoritative agent engineering handbook (invariants, dual-bundle CI rules, PBR & dyadic CLOD budgets, deployment).
- **[Architecture & Scaling Manual](./docs/ARCHITECTURE-AND-SCALING.md)** — Subsystem map plus step-by-step playbooks for adding sectors, moons, audio/PBR assets, Ultra GPU tuning, and Cloudflare R2/D1/Durable Objects.
- **[Production Baseline Checkpoint](./worklog/2026-12-16-production-baseline.md)** — Shipped capabilities and measured `57.93 FPS` (`1366x768`, Intel UHD 620) & `120 / 120` test verification.

Node.js 22+ is required for building and testing from source:

- `npm ci` installs the locked dependencies (`three`, `esbuild`, Fontsource, and Playwright dev tooling).
- `npm test` runs the headless simulation, swept-collision, Echo triangulation, docking, Nacre landing, storage, audio, and holomap unit tests.
- `npm run build` compiles the standalone offline **`Arclight.html`** bundle and logs its SHA-256.
- `npm run build:modular` compiles the modular content-hashed **`dist/`** bundle with `sw.js` and `pack-manifest.json`.
- `npm run verify:bundles` compares the checked-in packages against source and checks the modular cache hashes before rebuilding.
- `npm run qualify` runs the full 11-stage offline + live Chrome WebGL 2 release qualification pipeline (`worklog/qualification-report.json`).
- `npm run check:flight`, `npm run check:cinematic`, and `npm run check:touch` inspect the built bundle offline in Chrome (`CHROME_CHANNEL=msedge` for Edge) without rebuilding it.
- `npm run check:thumbs` exercises multi-touch, layout, ship switching and landing. `npm run check:transit` covers all six gate directions.
- `node handoff/probe.mjs Arclight.html 1366 768 --transit` records full-circuit and in-passage frame intervals.

![Umbra Expanse with continuous landable Nacre moon](guide/umbra.png)

## Credits

Earth day, night, and cloud maps, Moon, Mars, and Saturn textures are by [Solar System Scope](https://www.solarsystemscope.com/textures/), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). All worlds use fictional lighting, color grading, and procedural geometry/shaders.

Three.js uses the MIT license. Orbitron, Space Grotesk, and IBM Plex Mono are provided via Fontsource under the SIL Open Font License. Redistribution notices are included in the built HTML.

## Agent chat archive

The full professional export of the two agent windows that built this project lives in **[chat-export/](./chat-export/)**. Open [`chat-export/INDEX.html`](./chat-export/INDEX.html) for the Codex Desktop (GPT-6.3 Astra) thread and the Antigravity (Gemini 4 Neon XHigh) thread, with every photo from those chats.
