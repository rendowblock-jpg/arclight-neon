# Flight review · 17 December 2026

Companion to [Flight direction](../docs/09-FLIGHT-DIRECTION.md). The active checkout advanced from `6cfebe9` to `1b76f36` by fast-forward. This is local qualification. No production publication or gameplay changes.

## What survived the browser

![Browser chase crops, Spearhead, Phantom, Valkyrie above Vanguard, Reclaimer and Classic](../guide/flight-review-chase.png)

The top row shows 03, 04 and 07. The lower row shows 09, 12 and Classic. Compare the rear engine spacing, silhouette and canopy with the [overhead renders](../guide/airframe-review.webp). The broad orange hull and separate green engine pods remain legible. Reclaimer’s offset seat and exposed spine read much more clearly from above. Review that ship first in a moving rear-quarter shot before spending more polygons on small fasteners.

`node tools/fleet/check.mjs` passed. These are full-scene readings at 1,256 internal pixels wide, in the same order as the crops.

| Airframe | Draw calls | Triangles |
|---|---:|---:|
| 03 Spearhead | 39 | 178,189 |
| 04 Phantom | 39 | 178,121 |
| 07 Valkyrie | 39 | 181,001 |
| 09 Vanguard | 40 | 183,033 |
| 12 Reclaimer | 40 | 184,432 |
| Classic | 43 | 183,738 |

All six stayed below 45 calls here. The siphon sample used 40. The repeated triangle counts in the cloud report did not recur. Pose, simulation time, resolution and visible geometry affect the totals. A single view cannot establish worst-case cost.

## Modal and Blender

The [fleet tools](../tools/fleet/README.md) generated isolated .blend, GLB and PNG review files under `review/p1-cloud/review/fleet-forge/`. The local review recipe used Blender 4.2 Cycles, four CPU cores per worker, at most two concurrent workers, 16 samples, denoising, three bounces and 1,200 px square images. A 27 m orthographic field preserves relative scale. The first pass clipped the two longest noses. Only 09 and 12 were repeated with the camera shifted 4 m toward the nose. The board uses 18 px/m and nominal dimensions. No runtime assets were replaced. Actual charges were unavailable.

## Performance and reproducibility

Run `node handoff/probe.mjs Arclight.html 1366 768` alone. Headless Chrome 158 used ANGLE D3D11 on an Intel UHD 620 at DPR 1. One J circuit samples animation callbacks, which can miss GPU stalls and display latency. Dynamic resolution dropped to 983×552 in the [first sample](2026-12-17-p1-intel.json). Compare frame pacing and image clarity together.

| Sample | Ready (ms) | FPS | p50 / p95 / p99 (ms) | Worst (ms) | Over 34 / 50 ms |
|---|---:|---:|---|---:|---:|
| [Earlier fleet probe](2026-12-17-fleet-probe.json) | 6,481 | 58.14 | 16.7 / 16.9 / 33.4 | 233.2 | 7 / 3 |
| Tracked offline build | 9,250 | 56.43 | 16.7 / 32.3 / 33.6 | 183.3 | 20 / 9 |
| [Windows rebuild](2026-12-17-p1-repeat.json) | 8,152 | 57.65 | 16.7 / 17.0 / 33.4 | 166.4 | 9 / 6 |

Both new circuits logged zero HTTP attempts, errors or warnings. Variation between runs is large enough to preclude attributing a speed difference to the optimization. Capture cold and warm runs separately, trace the worst frame by sector and log resolution next to each spike.

## Verification

The budget test used a URL pathname as a Windows path, retaining a leading slash and escaped spaces. Using `import.meta.dirname` fixed discovery. `npm run qualify` passed 142 tests and all [qualification stages](2026-12-17-p1-qualification.json). Its offline hash remained unchanged during browser tests. The rebuilt offline and modular HTML matched the tracked files after CRLF normalization. The Windows rebuild produced pack `b9fc6d1a878c`. Restoring the tracked distribution returned pack `780ea9004f89`. `npm run verify:bundles` passed for both, including 48 modular files.

![Eight browser checks from Kepler to the cockpit](../guide/flight-review-scenes.png)

## Landscape replay

Chrome touch emulation at 760×277 CSS px, DPR 2, using the tracked offline build. QA positioning skips travel. The recordings include game audio. These checks do not measure phone thermals, hardware input latency or browser toolbar transitions.

![Umbra steering and thrust](../guide/flight-review-umbra.jpg)

The Umbra sequence exercised two simultaneous pointers, boost, brake, Echo, map, return and autopilot. At Rim the initial tap engaged autopilot in the first take. Moving audio activation before QA positioning isolated the approach. The Echo and surface cards occupy separate corners. The Kepler Gate label still crosses the radar and port wing. During landing, give the active pad priority and keep unrelated labels outside both the radar rectangle and ship silhouette. Repeat with the gate behind the pilot, then rotate mid-hold and verify pointer release.

![Rim approach with the distant gate label over the radar](../guide/flight-review-approach.jpg)

![Touchdown and recorded Echo at Rim](../guide/flight-review-record.jpg)

The extended take confirmed touchdown lock, the Liftoff button and the record captured message. Filing at Cairn remains unverified in this replay. The orange pulse temporarily overwhelms the horizon. Check reduced effects and bound the highlight before increasing bloom. Explain the 2 m/s speed during surface hold by distinguishing world speed from pad-relative motion in telemetry.

Local recordings live in `review/flight-lab/` as `p1-bar.mp4` and `hold-rim.mp4`. FFmpeg reported an Opus packet warning on both source recordings. The exported MP4s decoded without errors and measured audio peaks of −1.3 and −1.1 dB respectively. Listening quality and synchronization still need review.
