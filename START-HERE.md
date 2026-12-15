# ARCLIGHT · Production handoff

**For the owner.** Open the entire Arclight-Neon folder in Antigravity. Select **Gemini 4 Neon** directly and set its thinking level to **Extra** before starting the turn. This is Google's [Extra High setting](https://antigravity.google/docs/models/). Availability depends on the account. Paste the contents of NEON.md into the new conversation. No CLI, remote machine or plugin is required. To preserve the supplied handoff, keep the ZIP outside the working folder.

**For Neon.** This folder contains the real, editable source of the flying prototype plus an immutable reference, not a request to dream up a replacement. The owner values the existing view, flight and craft. Expand them into a launchable exploration game. The design is a recommendation and the backlog is a proposed sequence. Validate with the owner before materially changing scope. No public release has been authorized.

## First three minutes

1. Confirm your root contains package.json, src/flight.js, handoff/verify.mjs and reference/Arclight.html. The source Windows location is `C:\Users\DMR\Documents\ChatGPT\New project\Arclight-Neon`. A moved or extracted package uses its own root. Do not work on the original sibling Arclight folder.
2. Open reference/Arclight.html locally. Press J for the full circuit and C twice from chase to see the cockpit. Compare the five actual frames in guide/. The supplied README.md describes only this existing simulation.
3. Run the clean bootstrap in docs/08-FIRST-CHANGE.md. Review the collision evidence. Make the first implementation change there. Capture a before and after and keep the previous artifact recoverable.

## Reading order

| File | Why it matters |
| --- | --- |
| NEON.md | Ready-to-paste task for the Extra High session |
| docs/08-FIRST-CHANGE.md | Reproduction, file boundaries, regression cases and first review |
| docs/01-VISION.md | Player experience, opening expedition, Echo, places, controls and sound |
| docs/02-ENGINEERING.md | Directly measured baseline, source map and architecture choices |
| docs/03-SIMULATION.md | Fixed time, navigation, collisions, docking and surface reference frames |
| docs/04-GRAPHICS.md | Visual target, rendering passes, content budgets and acceptance shots |
| docs/05-CONTENT.md | Signal geometry, progression, authoring, offline use and save recovery |
| docs/06-QUALITY.md | Test matrix, evidence, release and rollback |
| docs/07-PRODUCTION.md | Estimates, milestones, staffing, decision rights and risk handling |
| handoff/backlog.json | All 42 tasks with dependencies, outputs and acceptance checks |
| handoff/expedition.json | Example launch content and an ideal, checkable survey fix |
| handoff/SESSION.md | Template for the next context handoff |

## What counts as progress

The current build is a verified starting point. The production edition is planned. Keep the interactive plan as a snapshot, append work logs separately and update a working backlog as work lands. Every stage needs a playable result or a measurable risk retired. A green test alone cannot approve art, handling or launch. No future feature in the plan is represented as shipped.

The original build embeds the necessary textures and fonts. The project includes the seven runtime texture inputs. Optional upstream baking sources and the original review scratch directory are excluded. Node and npm are needed for development. The first clean package install needs network or a populated package cache. The simulator and the plan reader work offline after extraction.
