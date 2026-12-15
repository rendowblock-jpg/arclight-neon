# Flight, physics, controls and reference frames

Simulation is authoritative and strictly headless. No module under `src/sim/` or `src/world/` may import DOM APIs, WebGL, textures, `AudioContext`, or `performance.now()`. Every physical outcome—contact, transit, triangulation sample, docking capture, and surface touchdown—depends exclusively on prior simulation state, validated world data, and tick-indexed pilot commands.

## 1. Fixed 120 Hz simulation clock

The baseline loop (`Math.ceil(elapsed * 90)`) changes the integration step size with display cadence, causing both cruise drift (`2.85 m` over 4 s between 30 and 144 Hz) and catastrophic 20 Hz collision tunneling.

- **Authoritative cadence:** `SIM_HZ = 120` (`SIM_DT = 1 / 120 = 0.008333... s`).
- **Frame clamp & catch-up cap:** Clamp incoming wall-clock frame delta to `0.10 s` and cap catch-up to `MAX_STEPS_PER_FRAME = 12`. If backlog exceeds the cap (for example after tab resume or a thermal pause), discard excess wall time cleanly and increment a `droppedSeconds` diagnostic counter—never explode physics or trigger surprise warp leaps.
- **Snapshot interpolation:** Store immutable `prev` and `curr` simulation snapshots around the latest tick. Render cameras, ship meshes, cockpit needles, and world-space markers interpolate using `alpha = accumulator / SIM_DT` (linear interpolation for positions/velocities/scalars, spherical linear interpolation for quaternions). On sector transit or hard reset, snap `prev = curr` to prevent cross-sector streak artifacts.
- **Determinism contract:** Replaying identical tick-indexed commands across 20, 30, 60, 90, 120, and 144 Hz render schedules—or with rendering disabled—must yield identical tick counts, identical ordered event streams `(runId, tick, seq, kind, subjectId)`, and matching positions/orientations at equal ticks.

## 2. Dual-mode 6-DOF flight model

Preserve the immediate, approachable feel of the original assisted ship while unlocking full 6-DOF precision for docking, Echo parallax orbits, and planetary landings.

| Mode | Default | Behavior | Primary use |
| --- | --- | --- | --- |
| **Coupled (Assisted)** | Yes | Velocity damps smoothly toward nose heading × target speed + local RCS thrust (`MAX = 680 m/s`, `BOOST = 1650 m/s`, reverse up to `-32%`). Angular rates damp cleanly on release. | Cruise, gate approaches, effortless first-minute flying. |
| **Decoupled (Inertial Drift)** | Toggle (`Z`) | Velocity vector is preserved in the active reference frame; attitude rotation pivots the ship independently of momentum. Main throttle and 6-DOF RCS apply direct acceleration along ship axes. | High-skill Echo parallax orbits, strafing around trusses, cinematic flybys. |
| **Target Velocity Match** | Action (`B`) | Commands closed-loop deceleration toward the selected target/station/pad's velocity vector (`v_rel -> 0`). | Rendezvous, Relay inspection (`<= 12 m/s`), station staging. |

### 6-DOF translational RCS & thruster fidelity
- Ship-local translational channels `strafeX ∈ [-1, 1]` (left/right) and `strafeY ∈ [-1, 1]` (vertical up/down) produce responsive low-speed maneuvering acceleration (`<= 95 m/s²`, capped lateral assist speed `140 m/s` in coupled mode) without fighting the primary cruise throttle.
- Every active rotational and translational impulse publishes a normalized 12-nozzle RCS firing bitmask/intensity vector in the tick snapshot so the view layer renders exact physical thruster puffs and structural foley audio.
- Brake (`Space`) zeroes cruise throttle, cancels boost, engages high-damping retro deceleration (`k = 6.0` in coupled mode, high-authority retro burn in decoupled mode), and triggers articulated airbrake surfaces.
- Boost depletes capacitor charge at `0.216 / s`, recharges at `0.10 / s`, requires release above `0.15` charge to rearm after full depletion, and always yields immediately to braking.

## 3. Continuous swept collision & contact resolution

All physical geometry is shared from asset-free world catalogs (`src/world/rocks.js`, station collider definitions, and Nacre's analytical heightfield).

1. **Broad phase:** Sector rocks are indexed in a uniform spatial grid (`cellSize = 512 m`) per sector so every tick inspects only nearby candidates along the swept AABB of `p0 -> p1`.
2. **Unified earliest-event sweep:** Inside each tick's movement segment `p0 -> p1`, the solver evaluates all active physical interactions simultaneously and resolves the **earliest normalized time `t ∈ [0, 1]`**:
   - **Asteroids (swept sphere vs. segment):** Exact quadratic intersection against `R_eff = rock.r * 1.05 + SHIP_MARGIN` (`10 m` baseline). Handles starting overlap (`t = 0`), center coincidence (safe deterministic normal fallback), exiting velocity (`dot(vel, n) > 0` does not trap or re-trigger), tangent epsilon, and deterministic ID tie-breaking when two rocks share `t`.
   - **Transit gate aperture (swept plane vs. segment):** Segment crosses the gate plane within radius `< 73 * scale` → initiates a single `jump` transition unless an earlier rock or rim contact occurred first (`t_contact < t_gate`).
   - **Transit gate rim & station structures (swept torus / capsule-vs-OBB):** Gate annular rim (`73 <= r/scale < 102`, `|axial| < 16 * scale`) and future station trusses/bay walls deflect cleanly without clipping.
   - **Nacre terrain (swept hull & 3-point gear vs. analytical heightfield):** Evaluates the exact same deterministic height function used by the CDLOD GPU mesh.
3. **Residual time & response:** After resolving contact at `t`, move ship to contact offset, reflect/damp velocity (`0.42` rebound on asteroids, `0.20` axial rebound on gate rims, tangential slide + glancing spark intensity on shallow scrapes), keep `speed = vel.length()` strictly coherent on the same tick, and consume remaining `(1 - t) * dt` up to `MAX_SUB_CONTACTS = 4` iterations (logging a diagnostic counter if saturated).

## 4. Explicit validated route graph & autopilot

- Replace modulo destination math `(sector + i + 1) % 3` with a compiled directed graph (`src/world/graph.js`) backed by stable string sector IDs (`kepler`, `vesper`, `umbra`), explicit gate IDs (`k-v`, `k-u`, `v-u`, `v-k`, `u-k`, `u-v`), explicit destination IDs, arrival anchors, and safe recovery anchors.
- Graph validation rejects duplicate IDs, self-loops, broken targets, non-finite coordinates, or unreachable sectors at build/test time.
- **Predictable obstacle-aware autopilot (`B06`):**
  - Any manual pilot input (`yaw`, `pitch`, `roll`, `thrust`, `strafeX`, `strafeY`, `boost`, `brake`, `matchVel`) cancels autopilot on the **very next simulation tick** with a single `disengage` event.
  - Tangent gate recovery computes an axial staging point (`1800 m` out along the gate normal) when approaching edge-on.
  - Forward cone look-ahead checks sector rock colliders along the flight corridor and applies smooth lateral avoidance bias so autopilot steers cleanly around intervening hazards instead of flying blindly into rocks.
  - Unreachable or blocked targets emit an explicit `blockedReason` in the navigation snapshot rather than oscillating indefinitely.

## 5. Single navigation solution per tick

Every tick emits one immutable `NavSolution` object consumed by the HUD reticle, edge arrow, compass tape, 3D radar, 3D cockpit MFDs, and spatial audio:

- `sectorId`, `targetId`, `targetName`, `targetKind` (`gate` | `station` | `signal` | `site` | `pad`)
- `rangeM`, `closureMps` (signed: positive = closing, negative = separating), `etaSec` (`number | null`)
- `headingDeg`, `pitchDeg`, `rollDeg`, `relativeBearingDeg`
- `progradeLocal` (unit velocity direction in ship space for HUD flight-path vector), `speedMps`, `flightMode` (`coupled` | `decoupled` | `auto` | `jump`)
- `uncertaintyM`, `blockedReason`, `approachEnvelope` (active docking/descent thresholds when near a berth or pad)

## 6. Hierarchical reference frames, docking & Nacre descent

- **Floating origin & frame tree:** `Sector Frame (double-precision m) -> Station / Moon Frame (rotating) -> Berth / Pad Local Frame`. When the ship moves > `4096 m` from the current render origin, rebase render-relative positions cleanly in one atomic step so GPU `float32` vertices never jitter at `25 km` or during centimetre-level docking.
- **Station docking (`Meridian`, `Spindle`, `Cairn`):** Clearance request activates a `15 m`-wing-compatible approach corridor with signed X/Y lateral error, roll alignment (`<= 8°`), closure limits (`<= 8 m/s` at capture), manual soft-capture or assisted spline finish, instant abort before clamp lock, and safe clear-corridor undock.
- **Nacre continuous orbit-to-surface physics:** Below handover altitude, transition smoothly into Nacre's rotating moon frame with radial gravity (`g_surface ≈ 1.62 m/s²`), automatic local-horizon up-vector reference, deployable 3-strut damped landing gear, terrain slope validation (`<= 14°`), contact footprint telemetry, surface hold/relaunch thrust margin, and safe pad checkpointing.

## 7. Input, session isolation & accessibility contract

- Bind strictly by physical `KeyboardEvent.code` with layout-aware display labels (`AZERTY` / `QWERTY` via `navigator.keyboard.getLayoutMap()` when available).
- Preserve every baseline binding (`W/S`, `A/D`, `Arrows`, `Q/E`, `Shift`, `Space`, `F`, `T`, `M`, `C`, `H`, `P`, `V`, `G`, `R`, `J`, `Esc`) and add non-conflicting action defaults: `Z` (Flight Assist Coupled/Decoupled), `B` (Match Target Velocity), `U/O` + `I/K` (6-DOF RCS strafe/heave), `X` (Echo Survey), `N` (Photo Mode).
- Support Gamepad/HOTAS axes with configurable deadzones, exponential response curves, inversion, and subtle rumble haptics.
- `blur`, `visibilitychange`, modal open/close, pointer capture loss, and controller disconnect flush all latched inputs immediately.
- **Tour isolation (`J`):** Entering the cinematic tour clones and freezes the pilot's active voyage state; exiting `J` restores the exact prior sector, pose, velocity, target, and camera without ever mutating progress or earning discoveries.
