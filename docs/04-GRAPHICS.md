# Visual target, rendering pipeline, shaders and tier budgets

Arclight's visual identity is already unmistakable in the five reference captures under `guide/`: crisp pearl-white/orange/carbon spacecraft silhouette, high-contrast Kepler sunrise over electric-blue airglow and golden nightside cities, machined cyan-lit transit gates, warm amber/crimson sector palettes, and razor-sharp HUD/cockpit legibility. The production renderer elevates this to a **2027-grade physically calibrated pipeline** while strictly protecting **60 FPS at `1366 × 768`** on the baseline Intel UHD 620 laptop.

## 1. Non-negotiable visual invariants

1. **Opening frame sacredness:** Launching into Kepler Reach must immediately read with the same horizon composition, blue atmospheric limb, crisp night city clusters, distant moon, `Arclight 07` low in frame, and clear sightline to `Vesper Gate`.
2. **Silhouette & material honesty:** Preserve the pearl-white ceramic panels, hazard-orange stripes, dark carbon seams, stencil `07` + insignia, smoked curved canopy, and cool cyan ion bays. Add micro-surface realism and articulated hardware—never turn the ship into noisy greeble soup.
3. **Zero HUD bloom & zero UI clutter:** Optical bloom wraps high-energy 3D emitters only (ion cores, beacons, gate rails, Echo emitters). Telemetry typography, reticles, and cockpit MFD text stay razor-sharp with full contrast in direct solar backlight and eclipse shadow.
4. **Honest scaling:** Never advertise native 1080p60 on hardware that secretly downscales nine times per minute (as measured in `evidence/circuit-1080.json`). Expose explicit quality tiers and report true drawing-buffer dimensions.

## 2. Unified celestial lighting & physically based materials

The baseline uses four inconsistent hardcoded light vectors across `sky.js`, `scene.js`, `field.js`, and `ship.js` under `MeshPhongMaterial`. Replace them with one authoritative **Sector Celestial Light Rig**:

| Sector | Primary Sun | Planet Bounce IBL | Rim / Shadow Character |
| --- | --- | --- | --- |
| **Kepler Reach** | Crisp warm-white solar key aligned to sky corona | Electric ocean-blue + soft cloud-white lower hemisphere | High-contrast daylight terminator; deep sapphire planetshine under wings. |
| **Vesper Drift** | Low golden-amber key through ring plane | Warm ochre-gold gas-giant + specular ice-ring fill | Dramatic planet-on-ring eclipse shadow and ring shadows across cloud bands. |
| **Umbra Expanse** | Stark pale-amber/crimson low key | Deep terracotta-crimson desert bounce + cold purple-slate zenith | Harsh shadow contrast on Nacre craters; headlights & Echo guide dark canyon flight. |

- **Color pipeline:** Render 3D scene in linear HDR (`THREE.HalfFloatType` render target on Balanced/Ultra, fast direct or half-res path on Compatibility) with calibrated **AgX / ACES Filmic** tone mapping and sRGB output encoding + subtle blue-noise dithering to eliminate dark-space banding.
- **Planet-bounce IBL & eclipse attenuation:** Generate a lightweight procedural dual-hemisphere / PMREM environment cube per sector (zero external HDRI bloat) and attenuate direct solar key + shadow intensity smoothly when the vessel enters a planetary, moon, or megastructure umbra.
- **PBR surface upgrade:** Upgrade hull, gate, asteroid, and station shaders to calibrated roughness/metalness with procedural micro-normal seams, anisotropic brushed titanium exhaust collars (with dynamic thermal blackbody glow under boost), and Fresnel smoked canopy glass with subtle interior MFD reflections.

## 3. Selective HDR bloom & post-processing budget

- **Half-resolution Dual-Kawase bloom** with Karis-weighted bright-pass extraction (threshold `> 1.15` linear luminance) and 3–4 mip passes.
- Strictly affects high-energy emissives (ion plasma shock diamonds, RCS thruster puffs, gate superconducting rings, docking approach lights, Echo nodes) and solar corona spillover.
- Completely bypassed for DOM HUD overlays and clamped below threshold on cockpit MFD canvas textures so avionics stay legible at `1366 × 768`.
- **Compatibility tier option:** On UHD 620 at `1366 × 768`, provide an ultra-low-cost 2-pass quarter-res emissive bloom or analytic additive glow fallback when the GPU pass budget approaches `13 ms`, selectable per tier.

## 4. Hero assets, camera cinematography & Echo cyberspace shaders

### Arclight 07 articulated hero craft (`<= 8` draw calls)
- Keep batched procedural geometry (`Ceramic/Titanium PBR`, `Canopy Glass`, `Emissives`, `Articulated Hardware`, `Ion Plumes + 12 RCS Micro-Plumes + Volumetric Searchlight`).
- **Articulated parts:** Split speed-brakes/airbrake petals that flare smoothly during `Space` braking; 3-strut deployable landing gear with hydraulic compression on Nacre contact; nozzle heat collars that glow under sustained boost.
- **12 directional RCS thrusters:** Positioned at nose/wingtip/belly quads, emitting crisp short blue-white additive jets mapped 1:1 to live rotational and translational simulation impulses.
- **Volumetric searchlight cone:** Soft depth-faded forward cone toggled manually or automatically when entering station bays and Nacre's `Shadow Basin`.

### Camera choreography (`src/view/camera.js`)
- **Spring-damped chase rig:** Critically damped spring offsets driven by angular velocity and longitudinal acceleration so the ship naturally shifts in frame during hard banks, pitch pulls, and boost surges.
- **Cockpit head-inertia:** Subtle G-force seat shift and apex look-lead in pilot view (completely disabled under Reduced-Motion mode).
- **Camera set:** Chase (`0`), Wide (`1`), 3D Diegetic Cockpit (`2`) — preserving the exact 3-step `C` cycle — plus Docking/Landing Belly Cam and HUD-free Orbital Photo Mode (`N`).

### Echo · cyberspace world shader layer (`X`)
- **3D Lidar / EM Scan Shell:** Expanding world-space spherical shell (`uScanOrigin`, `uScanRadius`, `uScanWidth`) injected into asteroid, station, and Nacre terrain shaders to trace razor-thin cyan/amber edge and topographic contour rings directly across real 3D geometry.
- **Depth-tested spatial constructs:** Persistent 3D bearing rays anchored at recorded sample coordinates, live collapsing uncertainty ellipsoid, segmented historical temporal ribbons (dotted = inferred, solid = verified) that genuinely occlude behind foreground rocks and hulls.
- **Shadow-Basin topographic cyber-vision:** Projects real-time elevation contours and safe-slope (`<= 14°` cyan vs `> 14°` amber) terrain overlay onto Nacre's unlit canyon floor.
- **Reduced-Motion parity:** Replaces expanding scan sweep with a calm `220 ms` crossfade and removes jump flash, roll sway, shake, and FOV surge.

### Nacre continuous orbit-to-surface CDLOD terrain
- One continuous spherical quadtree (6 cube-sphere root faces, morphing CDLOD patches with vertex skirt/geomorphing to eliminate cracks and T-junction popping) sharing an exact deterministic multi-octave crater + ridge + canyon heightfield with CPU/worker swept collision.
- Seamless transition from orbital analytic sky/sphere representation to physical mesh well outside visual pop distance—zero loading screens, zero duplicate horizons, zero hidden floors.
- Near-surface instanced boulders and thruster-driven regolith dust bursts below `35 m` AGL.

## 5. Explicit quality tiers & Intel UHD 620 hardware budgets

Baseline measurement (`evidence/circuit-1366.json` & `circuit-1080.json` on i5-8350U / Intel UHD 620 / Chrome ANGLE D3D11) established `59.32 FPS` (`p95 17.0 ms`, `max 166.5 ms`) at `1366 × 768` and `49.05 FPS` (`9` buffer resizes) at `1920 × 1080`.

| Tier | Target Hardware | Target Resolution & Pace | Render Budget & Features |
| --- | --- | --- | --- |
| **Compatibility** | Intel UHD 620 / thin-and-light iGPU | `1366 × 768 @ 60 FPS` (`p95 <= 17 ms`, hard floor `30 FPS`) | Analytic + fast 2-pass bloom, `<= 80` draw calls, DPR capped `1.0`, medium CDLOD terrain density, hysteresis-locked scaler (no thrashing). |
| **Balanced** | Modern iGPU / mid-tier laptop dGPU | `1920 × 1080 @ 60 FPS` (`p95 <= 17 ms`) | Full Linear HDR + AgX + Half-Res Dual-Kawase bloom, full planet-bounce PMREM IBL, high CDLOD density, volumetric searchlight & ice ringlets. |
| **Ultra 2027** | Desktop dGPU / Apple Silicon Pro+ | Native 1440p/4K (`DPR <= 1.65`) @ 60–120 FPS | Max CDLOD patch depth, dense near-field dust/ice volumes, high-sample atmospheric/ring scatter, crisp shadow cascades. |

### Hysteresis-locked dynamic resolution & stall elimination
- Replace the baseline 90-sample oscillation loop with a **deadband + cooldown controller**: step down only when rolling p95 exceeds budget for `2.0 s` (`minScale = 0.72`), step up only when rolling p95 stays below `70%` of budget for `5.0 s`, and never resize during a warp transition or camera cut.
- Eliminate the `166–216 ms` tour hitches via:
  1. `renderer.compileAsync()` shader warm-up during initial boot before clearing `#loading`.
  2. Strict zero-allocation render/tick hot paths (preallocated `Vector3`/`Quaternion`/`Matrix4` scratch pools).
  3. Per-sector texture residency management (load active sector packs + explicit `.dispose()` on evicted assets; verify zero GPU memory slope across a 2-hour soak).
  4. Built-in collapsible telemetry overlay (`Shift+F3`) showing frame time (`p50/p95/p99`), sim ticks, draw calls, triangles, active buffer size, and per-pass CPU/GPU timings (`EXT_disjoint_timer_query_webgl2` when available).

## 6. Visual acceptance suite

Every graphics or art milestone captures deterministic seeded frames (comparing against `guide/*.png` and prior sprint goldens) across:
1. **Kepler sunrise opening** (`1366×768` and `1600×900` — chase & cockpit).
2. **Backlight & eclipse silhouette check** (ship separation against bright sun and deep shadow).
3. **High-speed boost & airbrake/RCS response** (plumes, shock diamonds, HUD readability).
4. **Echo cyberspace scan & triangulation fix** (depth occlusion behind asteroids, crisp text).
5. **Meridian docking approach & capture** (corridor alignment, bay lighting, MFD legibility).
6. **Vesper rings & shadow projection** (planet-on-ring and ring-on-planet eclipse).
7. **Nacre orbit → descent → Shadow Basin → touchdown** (continuous horizon, terrain/gear contact, no seams).
8. **Touch mobile layout (`390×844`)** (no control overlap, readable compact cockpit).
