# Arclight · Local integration review · 15 December 2026

[Start flying](../guide/FLIGHT.md) · [Qualification record](qualification-report.json) · [Pack manifest](../dist/pack-manifest.json)

## Decision

Ready for hands-on flight review. Keep production unchanged until the frame pacing, close approaches and voice mix pass on the intended hardware.

Both supplied cloud transcripts lead to [PR 1](https://github.com/rendowblock-jpg/arclight-neon/pull/1), head `73ecff6`, based on `bc27f99`. [Run 27](https://github.com/rendowblock-jpg/arclight-neon/actions/runs/49534169095) passed for that head. The PR made real improvements to surface materials, ship braking, the cockpit, recorded audio and the score. Its checked-in modular distribution still came from `6ca2038`. A fresh build in a different preview environment could therefore show a newer game than this PC served. The local branch starts directly at the PR head and preserves those contributions.

## What this package adds

- **Frame cost.** Hidden sky pixels fail the depth test. Compat uses lower-cost ocean, cloud and terrain shading. Distant Nacre surfaces use fewer triangles and return to the original geometry for descent. Adaptive scaling reacts to sustained late frames. The fixed option is useful for comparing detail.
- **Navigation.** The chart now fits its action strip on mobile. Previewing a target, confirming it and starting the autopilot are distinct actions. It opens in the current sector and gate selection clears stale custom markers.
- **Expedition.** An uninterrupted two-second Echo observation while parked on Rim records a surface return. Recording triggers a checkpoint. The journal respects Meridian docking and receipt requirements, with the same persistent finale state as Enter.
- **Listening.** Six saved level controls, separate ambient and score fades, more reliable voice cancellation and correct survey and liftoff cues. The game retains the existing voice pack. No physical speaker listening test was performed.
- **Packages.** Checks cover the checked-in builds, file hashes and worker integrity. Asset files are published before entry points. The service worker checks content integrity as it stages the new cache and retains the preceding cache for open tabs.

## Measured flight

Headless Chrome on Intel UHD 620, 1366×768 viewport, DPR 1, default Compat with adaptation. Each run spans a complete three-sector J circuit of about 50 seconds. Intervals are measured using browser animation callbacks. They do not measure physical display presentation. Background load and adaptive sizing can change these numbers. This comparison covers the playable configuration, with different internal resolutions.

| Package | Mean FPS | p95 ms | p99 ms | Max ms | Over 50 ms | Smallest buffer |
|---|---:|---:|---:|---:|---:|---:|
| [Cloud PR 1](2026-12-15-pr1-circuit.json) | 46.00 | 33.6 | 49.7 | 283.2 | 13 | 1147x645 |
| [Local A](2026-12-15-integration-circuit.json) | 54.70 | 33.4 | 33.7 | 150.1 | 9 | 983x552 |
| [Local B](2026-12-15-integration-repeat.json) | 57.90 | 17 | 33.4 | 133.3 | 4 | 1229x691 |

Higher settings remain costly on this GPU. A short Balanced sample during the Umbra browser check measured 35.3 FPS at 1152×648 internally. It is a different workload from the table.

## Verification

All 107 tests and 11 qualification stages passed locally. The browser exercised both package types, three-sector transit, camera changes, touch emulation, focus loss, drift, toggles, save/export/import and recovery after an offline reload. Eight close-up captures use deliberate camera placement. The flight and landing regression tests run the simulation. Neither proves that a human pilot has completed all nine discoveries. The new CI comparison was checked locally with the native checkout and a second source copy using LF line endings.

- Local package `arclight-neon-c2d3df73f15c` with 48 hashed files
- Standalone SHA-256 `4bd5f2bf6b3fbd54a4938085be58cf46ca18e7ef06c7987309f0929aef1239a3`
- Classic SHA-256 `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3`

## Next acceptance pass

1. Compare Kepler's low orbit, the ship under braking, Vesper ring crossing and a Nacre landing in normal play. Watch shoreline detail, cockpit readability, terrain transitions and recovery after a jump. Measure p95 over sustained flight with identical fixed buffers as a separate renderer comparison.
2. Play from a fresh voyage through the three main receipts and both ending conditions. Reload mid-route, after filing and after the finale. Check that the journal, flight controls, navigation and voice agree.
3. Listen to the score under speech, braking and station clearance on speakers and headphones. Test a physical phone, gamepad and discrete GPU before claiming broader support.
4. Keep the two packages together. Use `npm run verify:bundles` before rebuilding, then `npm run qualify` for a new candidate. Historical handoff documents and earlier bench reports describe their original builds.
