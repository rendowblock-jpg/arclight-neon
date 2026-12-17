# Qualification and release

**[Current assignment · Two-thumb flight and gate transit](../handoff/NEON-FLIGHT-2026-12-17.md)** · [Startup and verification](../START-HERE.md) · [Measured baseline](../worklog/2026-12-17-flight-review.md)

The team must prove that a pilot can return to the same world after a crash, an update or a lost connection. The following checks are proposed acceptance criteria. Only the measurements in [the engineering audit](02-ENGINEERING.md) describe the current build. This handoff grants no public release authority.

## Protect the reference

Keep `reference/Arclight.html` immutable and permanently available as Classic. Verify its supplied digest before and after checks. Run legacy commands only in disposable staging. Today `tools/preview.mjs` imports `tools/build.mjs`, which writes the root HTML on import. Split assembly from inspection before qualifying a candidate. Pass the test runner an explicit artifact path and verify its hash at both ends. Exercise Classic from a file URL with network disabled. Exercise the expanded edition from a clean, local HTTPS origin and again after disconnecting. Keep separate browser profiles.

## Automated lanes

1. **Every change.** Pin runtime, package manager, browser and runner versions. Install from the lockfile with `npm ci`. Run `npm test`, then add static checks for typed contracts, units, content IDs, dependencies, duplicate grants and unreachable objectives. Preserve all 19 flight regressions. Build once in a clean directory. Validate the manifest, notices, asset budgets and absence of secrets. Run a short packaged launch, flight, manual takeover, save and reload. Fail on missing checks, uncaught errors, shader failures or unexpected requests.
2. **Integrated build.** Exercise all routes, the tour, camera changes and recovery fixtures. Extend `tools/tour.mjs`, `tools/cinematic.mjs` and touch coverage with state assertions. Replace pacing sleeps with bounded waits for specific events. Record a failing seed, input stream, first divergent tick, console, trace and images. Retain the original failure even if a retry passes. Keep secrets and real player profiles outside test fixtures.
3. **Candidate.** Repeat the matrix against the same packaged bytes. Compare two clean builds before signing and explain any digest mismatch. Require independent QA, visual, accessibility and release review. Store each verdict with build ID, environment, evidence path, owner and open exceptions. A skipped hardware run leaves that target unqualified.

## Risk matrix

| Risk | Reproduction and required outcome |
| --- | --- |
| Motion divergence | Replay tick-indexed commands at 30, 60, 120 and 144 Hz rendering, with jitter, long frames and rendering disabled. The 120 Hz simulation yields identical event order and state hashes on the same runtime. Define cross-runtime numeric tolerances per field. Compare by tick. No surprise catch-up after pause. |
| Collision and guidance | Fly all six directed routes. Sweep boost across tiny rocks, grazes, reverse entries and gate rims. Start inside contact and on boundaries. Resolve earliest impact once. Confirm autopilot can disengage, recover or report a blocked path. Match cockpit, radar and marker to the same navigation snapshot. |
| Expedition integrity | Survey from valid and invalid baselines. Dock, interrupt transfer, reopen and undock. Abort Nacre descent, land, relaunch and revisit. Finish both variants and resume free flight. Compare objective IDs and world changes after every restart. No repeated reward or stranded state. |
| Focus and accessibility | Reproduce map → close → Space brake. Lose focus with boost held, cancel a pointer, disconnect a controller, resize while paused and deny fullscreen or audio. Release all latched actions. Verify keyboard-only navigation, visible focus, remapping, text scaling, non-color cues, reduced motion and a muted full expedition. |
| Visual continuity | Compare seeded frames and motion at sunrise, gate entry, ring transit, cockpit, docking, terrain transition and touchdown. Review readable silhouettes, HUD occlusion, shimmer, seams and abrupt exposure changes. Require human sign-off for intentional reference changes. Update the illustrated guide alongside the feature. |
| Persistence | Inject interruption before and after each write or migration, low quota, blocked storage and simultaneous tabs. Round-trip exports across supported versions. Reject malformed, oversized or future files without changing the active slot. Restore the previous valid generation and report the affected revision. |

## Measured performance

Use visible browser runs on the i5-8350U, UHD 620, 16 GB machine at 1366 × 768. Prefer 60 FPS with a 30 FPS floor. Select and name a measured higher-tier device before claiming native 1080p60. Record browser, driver, display rate, power, temperature where available, preset, viewport, DPR and every drawing-buffer change. Test fixed resolution separately from automatic scaling. Headless and software rendering results serve functional coverage only.

Use three cold launches, three warmed repetitions of the same recorded expedition and a two-hour repeated traversal. Include approach, surface streaming, cockpit and return. Report per-scene median, p95, p99 and maximum frame intervals, hitches over 50 and 100 ms, input-to-visible-response samples, time to first controllable flight and resource growth. The legacy 480-callback average hides stalls. Proposed minimum acceptance requires p95 within 34 ms per steady scene, zero repeatable stalls over 100 ms during control, no lost inputs and bounded residency after unloading. For a 60 FPS claim require p95 within 17 ms. Track transition stalls separately and retain them in the complete trace.

Correlate slow frames with tick backlog, CPU work, GPU pass timings where supported, uploads, decoding, shader compilation and allocation. Mark missing counters unavailable. Export diagnostics locally after redaction. Require real keyboard and pointer tests on Chrome and Edge. Qualify each additional browser, controller and physical touch target independently.

## Offline operation and recovery

Download packs into a staging cache. Verify sizes, hashes and compatibility before atomically selecting a complete generation. Interrupt installation, evict a pack, mix versions and reopen offline. Preserve the last playable set. Show missing bytes and a retry action before departure. Never advance a mission into missing content. If durable storage fails, offer explicit temporary play with save export. On graphics context loss pause and restore resources from the checkpoint. If recovery fails, offer a safe restart. With no supported renderer provide actionable compatibility guidance.

## Promotion and incident response

Version the application, save schema, world data and pack manifests separately. Record compatible ranges and migration fixtures. Produce a SHA-256 inventory, source revision, dependency inventory, rights ledger, test report, known issues and recovery instructions. Have an authorized release operator sign the manifest with a protected key. Verify against an independently trusted public key and reject a modified test pack. Keep untrusted builds isolated from signing.

Block promotion for save loss, broken routes, unverified rights, integrity failures or missed minimum-device gates. Rehearse restoring the previous static manifest and caches with an upgraded save. Preserve a newer save if an old reader cannot open it. Restore a compatible copy or ship a forward repair. Only explicit owner approval of the exact digest permits public rollout.

After approval, halt distribution on a confirmed blocker. Assign an incident lead, preserve evidence, isolate the affected version, verify recovery and record the decision. Add a regression before reopening. Recheck supported browser updates, dependency advisories, migration coverage and backup restoration each maintenance cycle.
