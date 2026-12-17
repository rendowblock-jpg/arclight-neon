# Arclight fleet workshop

The regular game build uses the five checked-in GLBs in `assets/models/fleet/`. It needs neither Blender nor a cloud account. The prior Mk IV is available through the 07 slot. All six airframes work in the self-contained offline file.

## Artwork

The supplied orthographic views informed the planforms. Conflicting labels were reconciled using the silhouettes and nominal dimensions. The meshes are original, game-ready lofts with vertex paint. These are artistic interpretations, with no claim of CAD accuracy or subdivision-ready topology. The source is metres in starboard, aft, height order. Blender uses X, −Y, Z and exports glTF with +Y up. Moving pieces keep their own local axes in the sim.

The editable scene includes flat and curved meshes, paint attributes, studio lights, a camera and a transparent Cycles setup. In Blender, the optional Siphon, Overdrive and Shield meshes are hidden from renders by default. Enable their render icons to see the loaded configuration. The game controls these meshes using saved G Coin equipment levels. Weathering, heat, glass reflection, animated braking, plumes, gear, lights and claw actuation are applied by the game renderer. Studio renders show the base hull. The model files have no external texture dependencies.

## Reproduce a model

Use Blender 4.2 with Python 3.11 and numpy 1.26.4. The script expects an isolated working directory. It resets the Blender scene and writes flight.blend, flight.glb and optionally flight.png. Run in a new process only. Do not run in a live Blender editor session. On Modal the script runs in a fresh temporary directory in a CPU container. Use the Python CLI locally with bpy installed or the included Modal runner.

```powershell
# Inside a fresh scratch folder with standalone bpy installed
python /path/to/fleet.py 07 rear

# From the repo root with an authenticated Modal 1.7.1 installation
python tools/fleet/forge.py 07 --render front
python tools/fleet/forge.py 03 04 07 09 12 --render rear
```

The Modal commands start paid resource usage. The app permits two workers, four CPU cores and 4 GiB per worker with a seven-minute function timeout. It sends the recipe, ID and render option only. Output goes to `review/fleet-forge` and does not replace the checked-in GLBs automatically. The source computer also has a Windows account-specific encrypted credential and a launcher in `tools/fleet/run-secure.ps1`. Its default argument checks Blender availability. Explicit model IDs trigger rendering. Credentials are never required in source control.

## Flight integration

1. Compare the new mesh with its reference from front, rear, plan, negative pitch and pilot chase angles. Check seams, number orientation, the lowest gear point and every nozzle. Copy only approved GLBs to `assets/models/fleet`.
2. Check mounting coordinates and manual handling in `src/world/fleet.js`. The cameras, collector beams, reverser pivots, RCS and wheels or skids depend on these positions. Keep assisted route speeds stable. The contact system uses the game's shared collision margin. Landing uses the common Nacre envelope.
3. The packer uses a stable gzip timestamp and inlines one data URL per airframe. The selected model and inspected alternatives are decoded on demand. Both served and file releases work without network calls for models.
4. Run the checks below. Use a separate terminal for the local server. The Playwright tests use a new profile and save their captures to the ignored review folder.

```powershell
npm.cmd run verify:ref
npm.cmd test
npm.cmd run build
npm.cmd run build:modular
npm.cmd run verify:bundles
node tools/fleet/check.mjs
node tools/serve.mjs 4173
# From the second terminal
node tools/fleet/check.mjs http://127.0.0.1:4173/
node handoff/probe.mjs Arclight.html 1366 768
npm.cmd run qualify
```

The fleet check cycles every active hull and the old Mk IV, inspects both ends, switches via the narrow pause menu, reloads a saved selection, collects an outlying vault with the Vanguard and exercises thrust, braking and gear. The route benchmark measures requestAnimationFrame intervals. Compare at the same viewport and report the actual internal buffer sizes.
