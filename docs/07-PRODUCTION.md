# Production plan and decision rights

The owner requested an ambitious production plan and handoff. The experience direction below is a recommendation. The dates, staffing, cost, platform and release authority have not been agreed. Nothing in this package authorizes spending, public distribution or a production migration.

## Deliver in playable increments

The 42 work items in handoff/backlog.json are the initial plan. Each has an owner discipline, dependency IDs, intended output, acceptance check and effort range. Use the project reader for the complete interactive list. Every item starts planned. Reference evidence supplied today reduces startup uncertainty but cannot certify a future candidate.

| Phase | Work | Person-days | Acceptance decision |
| --- | --- | --- | --- |
| A | Baseline and reproduction | 6–12 | Clean build and a demonstrated failing case. No art changes. |
| B | Flight integrity | 18–35 | Same outcomes across frame schedules and absent rendering. Old six routes, control feel and camera remain intact. |
| C | The first expedition | 22–41 | The relay changes the world. Save, close, reopen and undock. Observe first-time pilots. |
| D | Graphics and scale | 34–68 | Kepler reaches final-look quality, the surface prototype works and minimum-device measurements support expansion. |
| E | Three living sectors | 42–82 | All intended places, a working moon, both finale variants and free flight. |
| F | Alpha to beta | 23–49 | Accessible end-to-end play, long-run stability, compatibility matrix, complete guide and no unresolved release blockers. |
| G | Release candidate | 9–19 | Provenance, exact artifact, human review and rollback rehearsal. No public launch by default. |
| H | Launch and stewardship | 5–12 | Authorized rollout and follow-up. Effort is active work, distinct from calendar observation windows. |

### Sequence and parallel work

Start with **A01 → A02 → B01 → B02**. Keep the first change reviewable. The collision regression cannot be traded for a new rendering feature. A03 and A04 can proceed after A01 in isolation. D01 may begin measurement after those two. B03 follows collision integrity and recorded baselines. Run the action and graph migrations beside one another once the clock is settled. Art may block out the relay after B05. C02 and C03 can then proceed beside persistence. Every phase requires all its tickets and dependencies to close before it is marked complete.

The critical engineering chain continues from B05 through D04, D05, D06 and D07. It then runs through station scale, Nacre flight, Umbra content, the finale and certification. The model gives roughly 73–150 working days to the G04 decision even with unrestricted parallel staffing. This mathematical lower bound excludes coordination, queue time, hardware access and external review. Never convert it into a promised calendar date.

**D07 is the main investment decision.** Present a playable Kepler expedition, a continuous terrain test, measured render captures and results from new pilots together. If one fails, fix that risk before multiplying content. If the owner needs an earlier private demonstration, freeze a Kepler preview with the original three-system tour preserved. Label it a preview and document what remains.

### Staffing and capacity

- **Creative lead and producer** own the experience, priorities, dependencies, playtests, schedule, change log and approval record. The owner retains release decisions.
- **Simulation and gameplay** own ticks, controls, physics, AI, mission state and world data. **Rendering and technical art** own frames, surface fidelity, tools, budgets and asset provenance. Define the shared coordinate and streaming contract before either builds the landing.
- **Experience, sound and content** own visual continuity, interfaces, accessibility, text, mix, individual locations and guides. **Platform, release and QA** own profiles, caches, manifests, automated qualification, hardware runs and incident rehearsals.
- A solo Neon session can implement these roles serially. Do not represent role labels as people who have already reviewed work. Obtain real pilot feedback, device tests and independent release review where required. Parallel contributors should use distinct scopes and one integration owner.

The proposed core totals **154–306 person-days through release decision**. Adding 20% planning reserve yields about 185–367 person-days. At three effective contributors with 3.5 focused days per week each, the capacity estimate is approximately 18–35 working weeks before outside delays. A solo contributor at the same allocation would need roughly 53–105 weeks. These estimates describe conventional team effort, not model runtime or a quote. H adds 5–12 active days. Ongoing support, commercial artwork and platform certification are separate.

Build a budget only after the owner supplies rates and commercial choices. Multiply each discipline's accepted days by its loaded rate, then add licensed assets, hardware access, distribution, localization, support and reserve separately. No invented cash budget. Re-estimate at B03, C06 and D07 from actual completed work. If schedule tightens, remove options in this order — experimental renderer, extra cosmetics, extra traffic density and optional side stories. Keep recovery, truthful scope, performance and accessibility gates. Renegotiate the content count explicitly before calling a reduced product 1.0.

## Weekly operating method

- Monday or start of cycle — select the next unblocked work item, declare the play experience it changes and save a before capture. Keep one risky subsystem change active per integration lane.
- Each change — specify a user-visible result, reproduce the old problem, make the smallest coherent change, run targeted tests, inspect the result and record the exact artifact. Pair every affected guide section with refreshed screenshots. Update evidence after every meaningful change.
- End of cycle — fly the integrated candidate on the minimum device. Show the same camera angles and failure cases. Report results, costs, limitations, pending approvals and the next objective. Review whether more content improves the experience or hides a navigation problem.
- At any handoff — use the session template in handoff/SESSION.md. The next agent should be able to identify which build exists, why the last decision was made and exactly what to run. Never use a green checklist alone as proof.

## Risk register

| Risk and owner | Evidence that triggers action | Response and fallback |
| --- | --- | --- |
| Simulation divergence · Simulation | A hit disappears under another frame schedule or under a disabled scene | Block the affected change. Minimize a replay, move the last render-side mutation into simulation, keep the prior flight path available. |
| Scale break · World | Horizon swims after rebasing, pad moves, terrain and hull disagree | Freeze content growth. Compare absolute and relative frames with a fixed camera and contact sphere. Keep the orbital build usable. |
| Visual regression · Art | The ship loses separation, the HUD blooms or the opening no longer reads | Compare canonical views in motion. Disable the offending pass or material and retune under the agreed key light. |
| Hardware cliff · Graphics | Long frames cluster at arrival or continuous resizing hides native cost | Capture CPU, GPU, residency and upload timings. Reduce work by pass, cap prefetch, suspend expensive options and report actual resolution. |
| Confusing exploration · Design | Players repeatedly turn in place without producing a new bearing | Teach movement with the receiver and a lead arc. Test it again before adding more signals. |
| Save loss · Platform | A crash, old reader, two tabs or content rollback changes earned state | Halt progression rollout. Preserve both revisions and reproduce from a redacted export. Repair forward or restore a compatible copy. |
| Supply and rights · Release | Missing asset license, unsupported runtime, failed integrity verification | Quarantine the item, retain a cleared fallback and regenerate inventory. Never waive a missing right by renaming an asset. |
| Capacity · Lead | Two cycles consistently exceed the high estimate or essential hardware remains untested | Re-plan the next public claim. Narrow supported scope transparently or keep the build private. |

## Beyond launch

A second physical body should reuse the Nacre authoring pipeline. Prototype a thin atmosphere, drag, haze and changing weather independently of gravity tuning. Start with one valley and prove ascent and recovery. A network of additional systems comes next if players return to explore existing ones. A shared universe, cloud profiles, native client or VR each requires a separate architecture, privacy, performance and operating-cost decision. Preserve the original offline path. The ambition is to deepen cause and effect at every scale before increasing the number of systems.
