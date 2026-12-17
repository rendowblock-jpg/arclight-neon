# Arclight | Flight direction and acceptance criteria

**[Two-thumb flight and gate transit · implementation and checks](../worklog/2026-12-17-transit.md)** · [Startup and verification](../START-HERE.md) · [Measured baseline](../worklog/2026-12-17-flight-review.md)

Phase 01 now includes the Kepler to Vesper crossing, manual recovery and an Echo landing at Rim. Dual sticks, transit audio and the real-time portal are implemented locally. Physical phone acceptance remains open.

**Decision record · 17 December 2026**

Audience · Local engineering lead, cloud contributors, artists and QA

Scope · The owner’s approved assessment, proposed sequence and measurable acceptance criteria. Each proposed feature needs evidence before it can be reported as delivered.

[Original creative intent](01-VISION.md) · [Architecture](ARCHITECTURE-AND-SCALING.md) · [Flight guide](../guide/FLIGHT.md) · [Cloud return report](../handoff/ASTRA-RETURN-SUPER-REPORT.md) · [Local evidence](../worklog/2026-12-17-flight-review.md)

## What the pilot should experience

The pilot leaves Kepler in a ship they can recognize by its engine note. A moving light crosses the planet’s limb. Following it reveals a survey vessel on a route, a weather front below and an Echo bearing the pilot can investigate. On approach, the surface resolves into landmarks that keep their position as the ship banks. The pilot knows when to brake, where to turn and whether landing is possible. On a later visit the world bears a visible trace of the discovery.

That flight is a design target. Preserve immediate control, the Kepler sunrise, the silhouette low in frame, the sightline over the nose and the ability to fly the entire core expedition offline. Aim for convincing materials, readable motion, physical cause and effect, and discovery at every scale. A beautiful opening frame earns attention. The next decision earns another flight.

## The starting point

The game already supports three sectors, a five-hull fleet and legacy Mk IV, ship switching, two chase distances, cockpit view, gates, docking, Nacre landing, Echo surveying, local progression, G Coin extraction and equipment. The main planets have orbital limits. Nacre has its own terrain and landing model. Do not promise universal planetary landings, combat, cloaking, an online economy or a complete salvage campaign.

At review time three distinct revisions existed. A URL, a local checkout and a green CI run can each describe different code. Always record the actual pack and loaded script before comparisons.

| Checkpoint | Evidence | Meaning |
|---|---|---|
| Cloudflare fleet | `20827eaf1d16`, `main-ROOWFR45.js` | Last observed production build before this review |
| Local before synchronization | `6cfebe9`, pack `8a5b436c2638` | Touch layout, planetary relief, ship shading, orbital braking and long-range rock queries |
| [PR 7](https://github.com/rendowblock-jpg/arclight-neon/pull/7) | `1b76f36`, pack `780ea9004f89`, `main-5ALNZYXO.js` | Merged source. [CI 52](https://github.com/rendowblock-jpg/arclight-neon/actions/runs/50051573694) passed 142 tests, reference and bundle checks |

### What the cloud pass bought

Gate rings, station machinery, distant rocks, vault beacons, engine lights and moving jaws share more rendering work. Vertex attributes preserve material differences and GPU pivots keep parts moving. Startup, ship swaps and postprocessing perform shader preparation. Integrated GPUs use an 18 ms late-frame threshold on Balanced and Ultra. Compat keeps its own 22 ms threshold.

The Spearhead's previous brake plates appeared abruptly. Permanently mounted dark cowls now slide and pivot, exposing the actuator and vents. The solar streak contracts close to the sun. Camera translation affects the near nebula and selected stars. A single dust pass contains three depth scales of roughly 92, 240 and 780 metres with velocity-responsive streaks.

![Five fleet airframes at a common scale](../guide/airframe-review.webp)

| Airframe | Earlier chase submissions | Cloud-reported final submissions |
|---|---:|---:|
| 07 Valkyrie | 65 | 39 |
| 03 Spearhead | 65 | 40 |
| 04 Phantom | 65 | 39 |
| 09 Vanguard | 69 | 40 |
| 12 Reclaimer | 69 | 40 |
| Legacy Mk IV | 75 | 40 |

Cloud rendering used SwiftShader. Those results suggest 38–47% fewer submissions in sampled views. They leave open the cost of shading each pixel, startup, memory pressure, battery use, motion and input latency. Several reported triangle totals repeat across different hulls. Check the mounted craft ID, visible nodes, camera, LOD and full-scene counts at identical poses. A different sampling instant can change totals. Keep the underlying readings.

## Delivery order

Landscape mobile usability, flight readability and performance apply to every phase. This order elevates the owner’s primary device above the sequence in the earlier cloud report.

| Phase | Work | Evidence needed to advance |
|---|---|---|
| 00 · Establish reality | Synchronize, verify exact builds, inspect and profile actual flight | Comparable runs on Intel hardware, all hulls, visual and audio evidence, recorded shortcomings |
| 01 · Landscape first | Touch control, composition, clarity and sustained performance | Clean takeover, brake, approach and landing with browser bars in both states and no blocked controls |
| 02 · Ship identity | Distinct cockpits, acoustics, machinery and handling | Identify each hull from the seat and by sound, inspect hardware in motion, confirm unobstructed navigation |
| 03 · Planetary exploration | Planet approach, asteroid scale, ring passage, traffic and station activity | A continuous descent or skim with coherent scale and a destination the pilot can follow |
| 04 · Consequence | Survey, harvesting risk, persistent world changes and progression | A return trip demonstrates what changed and why the ship choice mattered |
| 05 · Online continuity | Worker routing, D1, identity, receipt reconciliation and leaderboard | Replay and failure tests, offline parity, staging review and rollback |
| 06 · Release | Final image, audio, accessibility and device matrix | Matched captures, clean qualification, explicit release decision, live read-back |

### 01 · Make the phone a primary flight deck

The owner's Android screenshots showed a clearance prompt covering the ship, Echo and Nacre readouts occupying the same space, keyboard hints on touch, radar under the throttle rail and a soft hull. Preserve the difference between browser-owned fullscreen messages and game overlays. A HUD can avoid adding congestion while the browser owns the message.

- Test **760×277** with chrome, **800×357** fullscreen, **844×390** wide and **390×844** portrait in CSS pixels. Repeat at realistic device pixel ratios. Include rotation, cutouts, gesture bars, URL bar collapse and a short control finger lift during steering. Record the physical viewport and internal drawing buffer separately.
- Protect the center, target indicator, hull and approach path. Let left and right thumbs operate independently. Track pointer identities through capture, cancellation, lost focus and rotation. Never leave thrust latched after a cancelled hold. Check simultaneous steering, thrust, brake and Echo.
- Give immediate flight decisions priority. At Rim, keep landing guidance legible while Echo runs, then simplify the landed display. Ensure the ground-return action is discoverable without a keyboard. Test clearance at Cairn and docking at Meridian. Exercise Pause, Hangar, Journal, mixer, vault and chart. Verify the hit target at its center and edges, including the last action in every sheet. Aim for 44 CSS pixels on primary controls.
- Use the touch pixel budget in `src/view/orbit.js` with the governor in `src/main.js`. Compare hull legibility during turns at minimum scale. Record resolution drops, heat-related slowdown and recovery over a sustained run. A desktop viewport resize alone cannot qualify Android or iOS.

### 02 · Give every machine its own identity

| Craft | Cockpit and sound direction | Mechanical proof |
|---|---|---|
| Valkyrie 07 | Open multirole frame, balanced turbine, readable reference instruments | Precise transitions between chase, gear, braking and approach |
| Spearhead 03 | Low interceptor canopy, narrow rails, higher spool pitch | Longer braking decision at speed, seated reverse cowls through the whole stroke |
| Phantom 04 | Faceted framing, restrained reflections, quiet control jets | Precise sideways corrections and rock clearance |
| Vanguard 09 | Armored frame, deeper industrial drive and audible jaw load | Visible lower-edge claws follow the actual capture lock |
| Reclaimer 12 | Offset panoramic seat, slower machinery and asymmetric sightlines | Safe alignment of tools, cargo line and landing supports |
| Legacy Mk IV | Preserve the selectable original | Regression check on switching, upgrades and cockpit access |

Use shared instruments with craft-specific framing and genuine attachment transforms. Coordinate `src/world/fleet.js`, `src/cockpit.js`, `src/ship.js` and the camera. Audit wingtip clearance, gear contact and swept bounds before changing common collision rules. Compare full-thrust, coasting, braking and landing with matched inputs. Avoid camera motion that masks actual handling.

Each upgrade should have a physical home. Siphon geometry must meet its beam, overdrive hardware must respond to engine load and the emitter should visibly react when protecting the hull. Check every level and downgrade. Keep cockpit structure batched, screen center clear, the six audio buses, caption parity, mono, reduced motion and independent music/voice controls intact. Test structural transients, proximity cues, quieter idle and dynamic music against intelligible flight calls. Compare sound in blind playback at matched levels.

### 03–04 · Make the universe worth returning to

Choose one continuous journey before increasing content density. Leave Kepler, skim its clouds, track a moving vessel, enter Vesper’s ring, collect under a hazard, land at Rim and file an Echo record at Cairn. Revisit the affected site. Preserve angle, scale, sun direction, velocity and sound across transitions.

1. **Approach.** Connect orbital clearance, inward velocity and braking state to actionable guidance. A pilot should distinguish a skim, a protected orbital limit and a landable destination. Preserve lateral control. Lowering the planet boundary alone cannot supply terrain, collision or navigation.
2. **Surface and rocks.** Use altitude-dependent relief, anchored coastlines, atmospheric depth and offset cloud shadows. Inspect comparable moving passes at 1,200, 600, 250 and 100 m from a rock. Preserve calibrated basalt, smooth transitions and matching visual and physical contacts.
3. **Life.** Make traffic routes explainable. A vessel should approach a berth, yield smoothly, unload and depart. Check the orbital pair against gates and stations. Station lights, traffic, audio and clearance should agree. Give a curious pilot something to follow.
4. **Consequence.** Prototype one Vesper siphon hazard with readable onset, a meaningful escape and a recoverable consequence. Give each of the nine Echo sites an observable effect that survives save, reload and return. Test the main three-site journey and extended ending. Reward observation, navigation and ship choice.

### 05–06 · Preserve the expedition and release deliberately

The existing verifier and schema are starting materials. Before public persistence, design pilot identity, server-owned validation, idempotent receipt IDs, offline retries, reconciliation and failure recovery. Never rely on a secret embedded in the client. Exercise duplicate claims, concurrent requests, disconnect during settlement and account changes. Keep offline play self-contained with zero HTTP attempts. Treat database migration and production publication as separate decisions.

Check cold and returning browsers, service worker upgrades, saved voyages and fallback to the prior known-good Worker. Verify the public pack, script, assets, shaders and a playable flight after release. Publish current screenshots alongside the guide. Keep the immutable Classic reference and evidence intact.

## How we work

1. **Experience.** Record a real flight with the game mix, then use isolated QA poses for diagnosis. Label teleports, scripted inputs, emulated touch, device and renderer.
2. **Diagnose.** Tie a timestamp to a concrete failure. Separate rendering cost, simulation, input, layout and audio.
3. **Design.** State the pilot benefit, cost ceiling and the observation that would disprove the idea.
4. **Engineer.** Change the smallest coherent slice. Preserve fixed 120 Hz simulation, read-only views, deterministic saves, stable allocations, guarded shaders and both packages.
5. **Observe.** Repeat the same route, camera, inputs, settings and sound. Capture actual play and close-ups. Run unrecorded benchmarks separately.
6. **Compare.** Inspect motion and sound as well as stills. Report p50, p95, p99, maximum, counts over 34 and 50 ms, render scale, cold startup, draw calls, triangles and errors. Repeat cold and warm. Keep the Compat chase target at or below 45 calls in the agreed comparison scene. Investigate outliers even when the average looks good.
7. **Refine.** Retain changes that help in context. Preserve a reproducible counterexample for every remaining defect. Green tests alone cannot assess flight feel.
8. **Release.** Verify source, tests, hashes and offline recovery. Record commit, CI, device evidence, limitations and rollback. Update the walkthrough and handoff. Synchronization alone never publishes production.

## Modal and Blender are part of the regular art workflow

The owner prioritizes early Modal rendering and is willing to replenish credits. Optimize for useful evidence per job. Never spend to exhaust a balance. Start with one high-risk angle or mechanism, reuse the image and cache, then batch independent hulls only when the framing answers the question. Reserve higher sample counts and GPU time for outputs that benefit from them. Record worker settings, elapsed time and actual charges when available. Avoid speculative cost claims.

Use the [fleet workshop](../tools/fleet/README.md) as the reproducible starting point. Keep credentials outside the checkout. Keep reference renders, generated geometry and runtime captures distinct. Compare identical scale, sun, camera and exposure. Use Cycles to evaluate silhouette, bevels, joints, material separation and occlusion. Pair it with a browser frame to check what survives at real display size. Runtime-only brakes, reflections and exhaust need in-engine inspection. Re-bake AO after geometry edits, verify attachment pivots and compare silhouettes at each LOD. Keep large intermediates outside release assets.

The local lead owns the creative standard, integration, measured performance and acceptance. Cloud contributors should return bounded changes with source, before/after evidence, cost and unresolved risks. Google AI Studio can provide original concept sheets, motion studies, voice and music briefs through the owner. Keep a provenance record and use the simulation as the final judge.
