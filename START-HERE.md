# Arclight · Low-orbit cloud handoff

**[Start with the unfinished candidate](handoff/NEON-LOW-ORBIT.md)** · [Checks and open issues](worklog/2026-12-18-low-orbit.md) · [Review frames](handoff/orbit/README.md)

Use the branch containing code commit `17c0073`. The main-only instructions below describe the earlier workflow.

## Previous main checkpoint

**18 December 2026 · [Earlier checkpoint](worklog/2026-12-18-flight-depth.md) · [Full flight brief](handoff/NEON-FLIGHT-2026-12-17.md)**

Everything for this handoff travels with the checkout. A fresh cloud workspace can clone [the repository](https://github.com/rendowblock-jpg/arclight-neon) on `main`. For an existing checkout, inspect changes before synchronizing.

~~~sh
git status --short --branch
git fetch origin main
git log -3 --oneline --decorate origin/main
~~~

On a clean, non-divergent local main, run `git pull --ff-only origin main`. If the cloud workspace has its own branch, preserve its commits and integrate current main using that workspace’s normal workflow. Record `git rev-parse HEAD origin/main` before changing files.

## Verify what you pulled

1. Read [AGENTS.md](AGENTS.md), [the assessment](docs/09-FLIGHT-DIRECTION.md) and [measured results](worklog/2026-12-17-flight-review.md). Use [the current game](Arclight.html) for comparisons. The file under `reference/` is the immutable Classic.
2. From the root, use Node 22 or 24 and the lockfile. In a Linux cloud shell check the review files with `(cd handoff && sha256sum -c SHA256SUMS)`. This covers footage, draft patches and recording helpers. The old `handoff/manifest.json` and `PLAN.html` describe the original snapshot. Leave them intact.
3. Run these commands before any rebuild. The assessment baseline passed 142 tests. On newer revisions record actual counts. The earlier drafts have already been integrated and revised.

~~~sh
npm ci
npm run verify:ref
npm test
npm run verify:bundles
node tools/check-thumb-flight.mjs Arclight.html
node tools/check-portal-transit.mjs Arclight.html
~~~

4. Watch the [portal concept](handoff/media/Flow-portal.mp4), [phone flight](handoff/media/p1-bar.mp4) and [landing](handoff/media/hold-rim.mp4) with audio. Follow the [implementation and acceptance sequence](handoff/NEON-FLIGHT-2026-12-17.md). Treat the clips as the original comparison material. Do not apply the archived patches.

## Record the baseline

Use a machine with Chrome, WebGL2, FFmpeg and the installed dependencies. The helpers write to ignored `review/flight-lab/`. Run from the repository root. Use a distinct label for each build.

~~~sh
node handoff/lab/landing.mjs candidate cross gate bar rim
node handoff/lab/encode.mjs candidate-cross candidate-gate candidate-bar candidate-rim
~~~

The default target is the tracked offline file. Set `ARCLIGHT_URL` to a local modular server root to capture that variant. The lab uses QA positioning and scripted inputs. Check the traces, visible result and audio. The bar sequence reads the pad centers from the layout. Run the hardware probe separately from screen recording.

## Reference library

| File | Why it matters |
| --- | --- |
| [Architecture](docs/ARCHITECTURE-AND-SCALING.md) | Subsystems, invariants and extension points |
| docs/08-FIRST-CHANGE.md | Historical collision exercise, already addressed |
| docs/01-VISION.md | Player experience, opening expedition, Echo, places, controls and sound |
| docs/02-ENGINEERING.md | Directly measured baseline, source map and architecture choices |
| docs/03-SIMULATION.md | Fixed time, navigation, collisions, docking and surface reference frames |
| docs/04-GRAPHICS.md | Visual target, rendering passes, content budgets and acceptance shots |
| docs/05-CONTENT.md | Signal geometry, progression, authoring, offline use and save recovery |
| docs/06-QUALITY.md | Test matrix, evidence, release and rollback |
| docs/07-PRODUCTION.md | Estimates, milestones, staffing, decision rights and risk handling |
| handoff/backlog.json | Original 42 tasks with dependencies, outputs and acceptance checks |
| handoff/expedition.json | Example launch content and an ideal, checkable survey fix |
| handoff/SESSION.md | Template for the next context handoff |

[The earlier cloud report](handoff/ASTRA-RETURN-SUPER-REPORT.md) explains PR 7. [The older work plan](handoff/CLOUD-SUPER-HANDOFF.md) retains context for later phases. Log new work in dated files under `worklog/`.
