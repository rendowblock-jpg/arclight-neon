# Neon · Fly through the gate with both thumbs

**Arclight-Neon · Engineering and creative direction · 17 December 2026**

The owner’s next acceptance test is one continuous playable trip. On a phone with browser bars visible, take control above Kepler, turn toward Vesper, increase thrust, watch the ring come alive, fly through it and bank in the new sky. Then land at Rim in Umbra, record Echo and lift off. The ship, frame pacing, controls, light and sound must make sense together. Deliver that experience in the browser and in the standalone file. Keep desktop flight excellent.

**Current assignment on main.** The existing game has touch buttons and a gate transition. Dual sticks and the cinematic crossing are pending. Do these before the earlier cockpit, backend and world-expansion backlog. All shell commands start at the repository root. Everything below is tracked in Git.

## 1 · Resume without losing work

Use [the startup checklist](../START-HERE.md) to sync and verify the checkout of [rendowblock-jpg/arclight-neon](https://github.com/rendowblock-jpg/arclight-neon). Preserve newer work.

| Evidence | State |
|---|---|
| Last gameplay merge | `1b76f36f53d9b845be41fd2ad2b8026e86bfc3a4`, PR 7 |
| Assessment included in main | `2f743665c5777ffab3a4ecbe238fea860c3ef994`, includes the Windows test path repair, guidance, images and measured reports |
| Tracked game at both commits | Offline SHA-256 `b75a01140f31f969a8e4438c7b0c011a09a0aa62a3fbb374e84ca1805a9a0c2d`, modular pack `780ea9004f89` |
| Production | Earlier observation `20827eaf1d16`. No new deployment or live validation during this handoff |
| Interrupted work | Input, audio and test patches under `handoff/drafts/`. No new CSS, transit shader, camera or marker implementation. No tests run against the drafts |

The assessment, evidence and Windows test repair are already tracked. Read [AGENTS.md](../AGENTS.md), [Flight direction](../docs/09-FLIGHT-DIRECTION.md), [local results](../worklog/2026-12-17-flight-review.md) and [architecture](../docs/ARCHITECTURE-AND-SCALING.md). The older cloud reports describe the starting point.

**Watch these before coding.**

| Reference | What to inspect |
|---|---|
| [Flow portal](media/Flow-portal.mp4) | 720p viewing copy of the owner’s 10-second, 24 fps concept with original audio. Study the direction of movement and the late change of color. |
| [Umbra flight](media/p1-bar.mp4) | Existing touch controls with two simultaneous pointers at 760×277 CSS pixels in emulation |
| [Rim landing](media/hold-rim.mp4) | Kepler Gate tag crosses the radar and wing. The orange survey pulse obscures the horizon. |

![Flow timeline, read across each row at half-second intervals from 0.25 seconds](media/flow-timeline.jpg)

The videos are review material only. Keep them outside the game, service worker cache and deployment.

### Salvage the useful drafts

Review each with `git apply --stat` and read the patch before using it. Apply separately on a clean matching baseline. Example for the first slice follows.

~~~sh
git apply --check "handoff/drafts/01-thumbs.patch" && git apply "handoff/drafts/01-thumbs.patch"
git apply --check "handoff/drafts/03-probe.patch" && git apply "handoff/drafts/03-probe.patch"
~~~

- **01-thumbs** edits `src/index.html`, `src/main.js`, `src/platform/input.js` and adds `src/platform/touch.js`. The layout is unfinished. Complete `src/ui.css` before judging it. Review nested +/- hit handling, SVG sizing and desktop icon visibility. Check that replacing autopilot text preserves the icon, action target, accessible name and changing state.
- **03-probe** adds `tools/check-thumb-flight.mjs`. It is a proposed test, never executed. Verify the CDP touch IDs and end semantics against actual pointer events, expected RCS signs and current QA properties. Check overlay removal and landing timeouts. Add boost/brake, sheet hit tests and gate re-entry coverage. Never loosen a failing assertion until you have isolated the cause.
- **02-gate-sound** is a separate `src/audio.js` experiment. Once the visual timeline is stable, run `git apply --check handoff/drafts/02-gate-sound.patch` before applying it. Audit the shared sweep helper, sample offsets, pan fallbacks, scheduling across pause, original alerts and voice. It has no listening or test sign-off.

## 2 · Put the phone first

**Design from 760×277 CSS pixels at DPR 2.** This is the owner's short landscape case. Preserve a clear corridor from the reticle down through both exhausts. Use the existing navy, amber and cyan instrument language, thin etched arcs, recessed dark wells, precise vector marks and a moving puck with a visible neutral position. Use brightness and shape for press feedback. Inactive controls should recede over the stars and remain legible over sunlit clouds. Avoid opaque rows of identical boxes.

1. Place the steering well low on the left and the power well low on the right, inside safe-area insets. Try 96–112 px diameters at 277 px height. Keep 44 px minimum primary hit areas, with distinct boost and brake within right-thumb reach. Use the bottom middle for compact map, pilot, camera and Echo actions only where the ship clears them. Keep a large contextual action reachable from the right. Check the longest clearance and liftoff strings. Test the inset speed, throttle and radar against the actual wing span in chase and wide views. Give portrait its own vertical arrangement.
2. Left stick commands pitch and yaw. Right vertical sets throttle **rate**, right horizontal rolls. Keep the last throttle setting when released. Brake must arrest thrust reliably. Start with the draft’s radial clamp, progressive curve and wider roll detent. A slow straight push should not induce a bank. Support steering plus boosting and steering plus braking without a third finger. Maintain free look, keyboard, mouse and gamepad. A takeover should disengage autopilot once. A dead-zone tap should have predictable behavior.
3. Own each pointer by ID. Capture locally, never depend on only the primary pointer. Releasing a thumb must leave the other working. Clear transient axes, held actions and visual state on cancellation, lost capture, blur, pause, modal entry, jump and orientation change. Check whether browser-bar height changes unnecessarily cancel a hold. Cache pad bounds on press. No layout reads in the 120 Hz loop. Restrict gesture prevention to the game surface. Keep dialogs scrollable.
4. In `src/hud.js`, prioritize local navigation. During final approach, landing assist, surface hold or docking suppress unrelated gate tags and edge arrows while retaining radar information. In cruise keep a direction cue. Constrain tag and leader together against reserved thumb zones, ship, radar, active cards and safe edges. Fall back to a compact bearing when there is no space. Update cached bounds on layout changes. At Rim verify Echo and approach occupy different corners, no keyboard prompts, no clipped actions, readable record confirmation. Tame the survey flash. Explain pad-relative versus world speed if the readouts differ.
5. Compare at 760×277, 800×357, 844×390 and 390×844, including fullscreen transitions, rotation during a hold and enlarged type. Open every sheet, hit the first and last action, close, steer immediately. Repeat with 03 and 12 for extreme silhouettes. Keep desktop framing, cockpit instruments and controls intact.

## 3 · Direct the crossing

**The portal is a place the pilot crosses.** Its energy should gather on the physical ring. The ship must keep its identity, orientation, lighting response and thrust through the transition. The pilot can approach slowly, turn away, graze the rim, enter backwards or use a different gate. Tie the buildup to geometry and closure. Never run the reference as a timed cutscene.

| Flow time | What to translate | In-game trigger |
|---|---|---|
| 0–2.2 s | Quiet clear ring, planet and moon still readable. Twin blue exhausts extend under acceleration | Normal flight and real thrust |
| 2.2–4.2 s | Sparse inward curling streamers catch at the rim. Uneven cyan lobes, short electric forks and a dark eye emerge | Distance ramp, start around 3.8 km for a normal approach, tune by apparent radius. Existing proximity cue at 2.6 km |
| 4.2–6.3 s | A deep rotating throat with bright braided blue, violet undertones, dark lanes, sparks and parallax. The ship separates cleanly against it | Build toward full energy within roughly 1.6 km. Feather toward contact using axial distance and radial clearance |
| 6.3–7.0 s | Cold pressure front, brief impact and acceleration into depth. Keep the silhouette | Actual aperture crossing, first 15% of transit |
| 7.0–9.1 s | Dark vanishing point, twisted teal and violet nebula walls, varied near streaks overtaking the ship, quieter middle | 15–78%, conceal the sector swap at 50% |
| 9.1–10 s and beyond | An amber pinprick grows into warm light. Let the destination emerge, engines settle and controls return | Last 22%, ease to the real destination view and restore HUD |

These phase fractions are tuning targets. Keep `DURATION = 2.65` s in `src/flight.js` initially. The approach takes as long as the pilot needs. The jump begins at physical crossing, swaps once after 1.325 s and returns control at completion. `arrive` fires at midpoint. `warp` is a symmetric sine, so use `pose.jump / DURATION` for direction through the timeline. Check `src/sim/clock.js` carefully. Interpolating the elapsed jump counter down to zero can replay earlier phases on the last render. Handle discrete boundaries explicitly and test them.

### Rendering plan

1. **Aperture.** Replace or extend `createApertureVeil` in `src/gate.js` while keeping the gate at five meshes. Work in ring space with a seamless angular coordinate and a radial twist that tightens toward the center. Use contrasting bands of dark occlusion and luminous filament ridges, two different flow speeds and sparse branches anchored to hardware. Additive blending alone cannot darken a bright planet. Use controlled alpha, correct color space and depth testing. Prevent a visible circular decal edge. Keep both faces and the actual traversable opening consistent. Avoid multiplying long-running absolute time by varying charge, which jumps phase.
2. **Contact.** Use the active gate’s position, axis and scale from `src/world/graph.js`. Preserve `src/sim/contacts.js` swept plane crossing at radius below 73 × scale, the annular rim and original collision responses. Do not pull the player into a scripted camera or trigger a jump based on distance alone. Check the last metres for veil clipping through the chase ship. Coordinate engine surge, hull rim light and camera easing with the crossing.
3. **Interior.** Replace the simple open cylinder in `src/view/atmosphere-fx.js`. Prototype a camera-aligned, perspective tunnel with closely spaced depth rings near the eye, a gently bending axis and a sealed far throat. Use a deterministic tiling noise field with mipmaps shared by gate and tunnel. Layer longitudinal flow, angular shear, fine ridges, shadowed gaps and particles at multiple depths. Reuse the velocity streak pass in `src/field.js`. Give it a clear center and taper streaks before the near plane. Test front, rear, oblique and cockpit views. Keep the real airframe and plumes in front of the walls. Avoid exposing the departing gate, starfield, planets or destination during the central span. Skip fully obscured draws if measured beneficial, preserving per-sector visibility and lights on exit.
4. **Camera and light.** Coordinate `src/scene.js`, `src/view/camera.js`, `src/view/lighting.js` and `src/ship.js`. Existing FOV widens by up to 28° during warp. Check ship size before adding any more. Ease a cool travelling reflection across the airframe, then warm the forward edges. Disguise the lighting and bank reset at midpoint. Keep cockpit and reduced-motion views usable. The reduced-motion variant should convey travel with a calm, bounded transition, no rapid streaks, tremor or whiteout.
5. **HUD and sound.** Replace the current full-screen `warp^7` wash and center title in `src/hud.js` and `src/ui.css` with restrained local light and a quiet destination cue clear of the craft. Preserve HUD inertness, restore inputs on exit, and check tour, pause, mute and captions. Shape a distant intake, an electrical swell, a short low impact at contact, stereo air slipping past the wings, then a warm resolving chord at exit. Preserve voice intelligibility. Check mono phone playback, clipping, silence, reverse approach, lingering near the gate and repeated crossings. No sound nodes spawned per frame.

## 4 · Prove it before handing back

Use small reviewable changes. First establish two-thumb flight, then a single convincing Kepler → Vesper crossing, then extend and verify every route. Retain the read-only view boundary, 120 Hz simulation, existing Classic reference and evidence files. Include new modules in both builds. Use LF for hashed sources. No external dependency at runtime, no full-screen CSS blur over WebGL, no per-frame texture creation or shader compilation. Prewarm hidden materials. Guard powers, normalization and inverse trig on ANGLE.

~~~sh
npm run verify:ref
npm test
npm run build
npm run build:modular
npm run verify:bundles
node tools/check-thumb-flight.mjs Arclight.html
node tools/fleet/check.mjs
npm run qualify
npm run verify:bundles
node handoff/probe.mjs Arclight.html 1366 768
git diff --check
git status --short
~~~

Run the new probe after integrating it. Adapt the browser channel to the installed engine. Verify the tracked HTML and the entire modular pack including removals and service worker. A locally passing rebuild can still fail CI when generated files are missing. Never change reference hashes to pass. Recheck a fresh offline file with networking blocked, plus cold and returning modular loads.

**Required evidence**

- Test all six directed routes, manual and autopilot, reverse entry, a miss, rim strike, crossing under boost, cockpit, chase, pause/resume, reduced motion, tour and a second jump without reload. Assert one jump and arrival, the expected destination, no stuck input or missing HUD. Include a sequence of frames immediately before, during and after the midpoint and exit. No single attractive still can establish continuity.
- Capture two uninterrupted clips with game audio, a desktop and short landscape approach through recovery, plus a two-thumb steering, brake, Echo and Rim landing run. Use the [capture instructions](../START-HERE.md#record-the-baseline) with a fresh run name. Adapt the old bar sequence to the actual pad centers, log the control events and verify touchdown rather than guessing from elapsed seconds. Ensure FFmpeg decodes the outputs, inspect the levels and listen. Record frame timing separately from capture.
- Report renderer, hardware, viewport, DPR, actual internal buffer, tier, warmup and route. The local Intel UHD 620 baseline at 1366×768 gave 56.43 and 57.65 FPS, p95 32.3 and 17.0 ms, maxima 183.3 and 166.4 ms. Prior chase frames used 39–43 calls. Investigate frame misses, startup and resolution loss together. Compare the same shots and multiple circuits. Preserve the existing compact touch budget in `src/view/orbit.js` and adaptive governor in `src/main.js` until measured. Profile the actual jump as the governor pauses changes in transit. Target steady 60 where feasible. Report software rendering and emulation separately. Real Android and iOS heat, latency and sustained performance remain open until measured.
- Update `guide/FLIGHT.md`, control help, current screenshots and a dated worklog. Return exact source SHA, offline digest, pack ID, tests, media, regressions, unverified devices and next highest-value fix. Distinguish local, branch, merged and live states. Keep credentials, intermediate renders and review videos out of the release. Follow the owner’s current release instructions. This brief alone grants no publication or production access.

## 5 · Use outside tools only for a specific gap

The owner can bridge Google Flow chats for images, video, music and sound. The supplied concept is sufficient for this pass. If the exit remains ambiguous, request one study with the same clip attached.

> Continue the chase shot from the warm point in the final second. Four seconds, 16:9, 24 fps, one uninterrupted camera. Preserve the same white and amber ship, twin engine spacing and scale. Let the amber point dilate into a real opening. Cool violet walls peel past the lens, warm light moves across the hull, then reveal a ringed gas giant and a distant station. Hold clear flight for the last two seconds. Preserve inertia and exposure. No cut, text, HUD, music, extra ships, white frame or redesigned geometry. Provide a separate effects-only track if available.

Use Modal and Blender for an isolated unresolved asset question such as rear-quarter material separation or a gate hardware light study. Reuse `tools/fleet/` and compare against a browser capture. A faster offline render cannot validate a WebGL transition or touch latency. Budget by observed cost, use small previews first and keep authentication out of prompts, logs and patches.
