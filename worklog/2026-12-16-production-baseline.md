# Arclight · Production Baseline & Cloudflare Release · 16 December 2026

[Handbook](../AGENTS.md) · [Architecture & Scaling](../docs/ARCHITECTURE-AND-SCALING.md) · [Qualification Record](qualification-report.json)

## Checkpoint Summary

- **Git Branch -> Merge Target**: `codex/expedition-continuity` -> `main` (`origin/main`)
- **Live Cloudflare Deployment**: https://arclight.sahelflow.workers.dev/ (Worker `arclight`, Workers Static Assets + `_headers`, observability logs & traces enabled)
- **Reference SHA-256 (`reference/Arclight.html`)**: `16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3` (immutable, verified intact)
- **Offline Classic Bundle (`Arclight.html`)**: `12.75 MB`, SHA-256 `4316a8b1364825561a73fae29f684aa24c5b9acebc3ceac0a3c82da707a44d3c`
- **Modular SW Pack (`dist/`)**: `arclight-neon-54aa2c062b77` (48 verified source/pack files + SRI `sw.js` + `pack-manifest.json` + `_headers`, `9.42 MB`)

## Key Shipped Capabilities Since `bc27f99`

1. **Expedition Continuity & Complete Mission Flow**: Cross-sector autopilot persistence, all 9 persistent world deltas reshaping traffic/ribbons/guides, Rim Observatory 2 s surface auto-lock, Echo live parallax & rock-occlusion checks, `DockingSystem.reset()` semantics, Meridian 3-site & 9-site finale completion, and interactive 3D/Flat Holomap + Journal export/import.
2. **Ship Articulation & 2-Stage Thrust Reversers**: Flush-stowed titanium clamshell reversers with locked chrome hydraulic actuation pistons, volumetric `REVERSER_PLUMES`, and off-sector manual landing gear animation (`Y`).
3. **AAA Planetary, Basalt PBR & Dyadic CLOD Pipeline**:
   - 768x768 monolithic fractured basalt PBR albedo + packed Scharr normal/cavity maps (`0.0840` luminance, `0.7155` cavity mean) across Kepler, Vesper, and Umbra.
   - 4-tier 1:4 dyadic spherical geomorphing asteroid CLOD pyramid (`180 / 720 / 2,880 / 11,520` tris) with single shared `refMaxR`, hysteresis bands, and scale-invariant `relDist` shader LODs (eliminates distance pop while cutting close hero triangles by 31.5%).
   - Constant-box (`540 m`) Vesper ring shards with smooth `aRank` activation fade and continuous Nacre 6-face cube-sphere terrain (`< 0.15 m` flat pads).
4. **Audio & Service Worker Hardening**: 6-bus Web Audio mixer, 24+ studio MP3 avionics cues, `1650 Hz` vocal pocket EQ, tape-saturated electro-wave synthwave, and network-first `index.html` Service Worker updates.
5. **Cloudflare Edge Distribution**: `_headers` cache policy (`no-cache` entrypoints, 1-year `immutable` hashed assets) verified live on Chrome with `0` HTTP 4xx/5xx or shader errors.

## Verified Metrics (`npm run qualify` & `npm run probe:1366`)

- **Unit & Integration Tests**: `120 / 120` passing across 14 test suites (`tests/*.test.mjs`).
- **Full 11-Stage Qualification (`npm run qualify`)**: `11 / 11` stages passed (`touch`, `tour` 60 FPS, `cinematic`, `B04/B06`, `2027` features, `deep showcase`, `AAA closeups`).
- **Intel Core i5-8350U / Intel UHD Graphics 620 (`1366x768`, Chrome 158, `compat` default)**:
  - Mean **`57.93 FPS`**, `p50 16.7 ms`, `p95 17.0 ms`, `p99 33.4 ms`, `over50: 7`, min adaptive buffer `1229x691`, `0` errors, `0` warnings, `0` HTTP attempts during offline probe.
- **Next Suggested Steps**:
  1. Optimize `balanced`/`ultra` Kawase bloom in `src/view/postfx.js` (half-res bloom chain) to lift Ultra FPS on Intel UHD 620.
  2. Wire optional Cloudflare D1 / R2 / Durable Object endpoints into the `arclight` Worker when adding cloud saves, leaderboards, or sector co-op.
