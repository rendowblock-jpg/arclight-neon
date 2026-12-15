# ARCLIGHT-NEON Final Delivery Checkpoint

- **Date:** 2026-12-14
- **Builder:** Gemini 4 Neon (Antigravity multi-agent build)
- **Workspace:** `C:\Users\DMR\Documents\ChatGPT\New project\Arclight-Neon`
- **Test Machine:** Intel(R) Core(TM) i5-8350U CPU @ 1.70GHz · 16 GB RAM · Intel(R) UHD Graphics 620 (ANGLE Direct3D11) · Windows 10/11 (`win32 10.0.26300`) · Chrome `158.0.8127.108` · Node `v24.12.0`

## Artifact Integrity & SHA-256

| Artifact | Size | SHA-256 | Status |
| :--- | ---: | :--- | :--- |
| `reference/Arclight.html` (immutable Classic) | `11,003,319 B` | `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3` | Verified unchanged (`verify.mjs --reference-only`) |
| `Arclight.html` (standalone offline build) | `11,321,334 B` | `7ed7e7f75711a0f30897fa5a93bf79e8ef849dde7ef14465edb394f175848b43` | Immutable across all 10 qualification gates |
| `dist/` (modular offline Service Worker pack) | 14 hashed assets + `sw.js` + `pack-manifest.json` | Build ID `arclight-neon-5966063b0d32` | Verified over local HTTP (`SW=true`, 0 404s, 14/14 SHA-256 match) |
| `PLAN.html` (compiled handoff reader) | `11,264,150 chars` | Built via `python handoff/reader.py` | Complete with `docs/01`–`08` + `handoff/manifest.json` |

## Directly Verified Automated Gates (`worklog/qualification-report.json`)

All **10 / 10** gates in `node tools/qualify.mjs` exited `0` with zero console errors, zero WebGL shader errors, zero uncaught page errors, and zero outbound network requests:

1. **Reference Integrity** (`handoff/verify.mjs --reference-only`) — PASS
2. **Unit & Simulation Tests** (`74 / 74` pass in `1.57 s` across `tests/contacts.test.mjs`, `expedition.test.mjs`, `flight.test.mjs`, `frames.test.mjs`, `mission-bridge.test.mjs`, `nacre.test.mjs`, `simulation.test.mjs`, `storage.test.mjs`) — PASS
3. **Standalone Offline Bundle Build** (`tools/build.mjs`) — PASS
4. **Modular Offline SW Pack Build** (`tools/build-modular.mjs`) — PASS
5. **Touch Mobile QA (`390×844`)** (`tools/preview.mjs touch 390 844`) — PASS
6. **Flight & Route QA (`1366×768`)** (`tools/preview.mjs tour 1366 768` — locked `60 FPS`, `480` frames, `buffer: 1366`) — PASS
7. **Cinematic & Tour Isolation QA (`1600×900`)** (`tools/preview.mjs cinematic 1600 900` — `0 transits` preserved after `J` tour) — PASS
8. **B04/B06 Focus, Drift & Telemetry QA (`1366×768`)** (`tools/check-b04-b06.mjs` — `FPS 60.0 | p50 16.7ms | p95 16.8ms | 1366x768 | compat | calls 22 | tris 135163`) — PASS
9. **2027 Graphics, Echo, Holomap & Nacre QA (`1600×900`, Balanced Dual-Kawase HDR Bloom)** (`tools/check-2027-features.mjs` — `Balanced-tier Umbra: calls 27 | tris 191297`) — PASS
10. **Deep Showcase & Modular SW Pack QA** (`tools/check-deep-showcase.mjs` — captions, articulated ship airbrakes/gear/RCS/searchlight, Umbra Holomap, Meridian tracking, accessibility modes, photo mode, `dist/` HTTP + SW) — PASS

## Directly Measured Hardware Circuit Telemetry (`handoff/probe.mjs`)

Measured identically on this Intel i5-8350U / Intel UHD 620 machine (`requestAnimationFrame` intervals during a full 3-sector `J` circuit):

| Metric | Classic `1366×768` (`evidence/circuit-1366.json`) | Neon `1366×768` (`worklog/final-circuit-1366.json`) | Classic `1920×1080` (`evidence/circuit-1080.json`) | Neon `1920×1080` (`worklog/final-circuit-1080.json`) |
| :--- | ---: | ---: | ---: | ---: |
| Mean FPS | `59.32` | **`59.88`** | `49.05` | **`57.88`** |
| Ready time (`readyMs`) | `6,221 ms` | **`3,344 ms`** | `4,584 ms` | **`3,765 ms`** |
| `p50` interval | `16.7 ms` | **`16.7 ms`** | `16.7 ms` | **`16.7 ms`** |
| `p95` interval | `17.0 ms` | **`16.9 ms`** | `34.0 ms` | **`17.0 ms`** |
| `p99` interval | `18.8 ms` | **`17.0 ms`** | `49.9 ms` | **`33.4 ms`** |
| Max spike (`max`) | `166.5 ms` | **`66.7 ms`** | `216.6 ms` | **`83.2 ms`** |
| Frames > 34 ms | `5` | **`2`** | `116` | **`6`** |
| Frames > 50 ms | `3` | **`1`** | `21` | **`3`** |
| Resolution resizes | `0` | **`0`** | `9` | **`0`** |
| HTTP / Errors / Warnings | `0 / 0 / 0` | **`0 / 0 / 0`** | `0 / 0 / 0` | **`0 / 0 / 0`** |

## Visual Defects Caught & Fixed During Live Screenshot Inspection

1. **Audio Caption Formatting**: Fixed `audio.setCaptionHandler` object unpacking so captions display crisp structured cues (`ECHO  Echo receiver scanning carrier`, `FOLEY  Retro-braking thrusters`) instead of `[object Object]`; defaulted captions to `Off` in Settings for a clean minimalist flight HUD until toggled on.
2. **Echo Bar & Notice Spacing**: Adjusted `#echoBar` (`top: 108px`) and `body.echo-active #notice` (`top: 214px`) so compass `000°`, Echo survey panel, and transient notices never overlap.
3. **3D Holomap Footer**: Separated legend and interaction hints into a dedicated `.al-holo-footer` strip below the 3D canvas so entity labels (`Mirror Orchard`, `Umbra Gate`) never collide with legend text.
4. **Echo Lidar Scan Wave**: Upgraded `echo-fx.js` scan shell from wide cosine bands to `fwidth`-calibrated crisp holographic hairlines.
5. **Nacre D3D11 NaN Fix & Lighting**: Fixed Windows ANGLE/D3D11 `pow(0.0, 0.82)` NaN across Nacre's night hemisphere, added `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`, and calibrated grazing lunar sunlight + warm crimson Umbra planetshine.
6. **Station Berth Alignment**: Aligned `Meridian`, `Spindle`, and rotating `Cairn` meshes 1:1 with `resolveStationFrame()` and `-dockPortLocal` so docked craft sit accurately inside illuminated berths without clipping.
7. **Modular `dist/` Asset URLs & Favicon**: Set `entryNames: '[name]-[hash]'` + `publicPath: './'` in `tools/build-modular.mjs` and added an inline Arclight SVG favicon so `dist/` serves cleanly over HTTP with zero 404s.

## Scope & Hardware Caveats (Unverified Externally)

- Performance and WebGL2 behavior were directly verified on Intel Core i5-8350U / Intel UHD Graphics 620 / Windows Chrome 158 (Compatibility `1366×768` and `1920×1080`, Balanced HDR Bloom `1600×900`, and Mobile Touch `390×844` emulation).
- Discrete desktop GPUs (Ultra tier `1440p`/`4K`), macOS Safari, Linux Mesa, physical iOS/Android touchscreens, and physical USB/Bluetooth gamepads were not attached to this workstation and remain to be spot-checked on target devices when available.
