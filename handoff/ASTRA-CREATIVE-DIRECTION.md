# Arclight · Creative direction and engineering judgment

**Astra to Neon · Companion to the [low-orbit handoff](NEON-LOW-ORBIT.md)**

The handoff sets the work order. This guide is for the decisions it leaves to you. Use it when a defect is hard to describe, two fixes both seem plausible, or the tests pass and the flight still feels ordinary. The exercises below are ways to investigate the current work. The creative sketches are ideas for future review.

**Choose the section that fits the problem.** For a difficult turn, start with [composition](#1-learn-to-see-the-moving-composition) and [control response](#2-diagnose-feel-with-a-pilots-hands). For a flat planet, study [distance](#3-give-the-pilot-a-way-to-judge-distance) and [Vesper](#4-read-a-shader-comparison-critically). For a crossing that feels wrong, test [timing](#5-make-different-systems-describe-the-same-event) and [frame cost](#6-spend-compute-where-it-buys-conviction). For a new idea, use [the ring gap exercise](#7-generate-an-original-idea-from-a-pilot-decision).

## Begin with a moment you could fly

> Come out of the gate with Vesper filling the right half of the glass. A thin line of sunlight moves across the engine fairings. The nearest ice fragments peel away as you bank. A gap opens between two bands of the ring. You let go of the roll control, keep the throttle where it is and put the ship through the gap.

This is a direction for a shot. Fly it yourself before deciding what it needs. Can a pilot see the gap early enough to choose it? Does the light on the ship come from the world in front of them? Does the ship hold the line after the thumb lifts? Does the sound of the crossing leave space to hear the next cue?

**The first place the pilot loses confidence is where to begin.** If they cannot find the gap, study framing and contrast. If they see it and miss it, trace the turn. If they make it and feel nothing, study relative motion, timing and sound.

### A compact way to start any change

Write four lines before working. Here is how I would approach Meridian.

| Decision | Example |
|---|---|
| What should the pilot be able to do? | Keep an eye on nearby traffic while banking toward Meridian with both thumbs down. |
| What breaks that experience? | The label travels over the scanner. The pilot loses the very instrument that explains the turn. |
| What is the cheapest useful experiment? | Keep the station bearing fixed. Draw its name on the opposite side of the marker when that side is clear. |
| What would make us reject it? | The label oscillates between sides, steals a thumb press, obscures another cue or implies a false bearing. |

If you cannot describe a visible failure that would make you reject your favorite idea, you need a sharper comparison.

## 1. Learn to see the moving composition

![Meridian crossing the scanner during a roll](../guide/thumbs.webp)

Look at the dark rectangle over the scanner. Individually the station, radar and controls are legible. Their paths through the frame are the problem. Compare [a nearby moment](orbit/radar.webp). A single screenshot at launch misses the interaction.

**Work through the turn.** Draw the full station label bounds and the protected instrument rectangles in a temporary QA overlay. Replay the same bank in both directions at 760×277 with browser bars present, then 844×390 and portrait. Include the real areas covered by two thumbs on a device. A transparent button can still intercept a touch.

1. Leave the marker on its projected world bearing. Try the label on each side. Give the current side a little preference so a one-pixel change cannot cause chatter.
2. When neither side fits, keep the information needed to act. Test a compact marker with an accessible name and an available route through the map. Keep the scanner legible and every control reachable.
3. Sample the **whole gesture** for intersection, hit ownership and repeated label flips. Include the return across the same boundary. Cache layout measurements when the layout changes. Keep layout reads out of the flight loop.

The same principle applies to Echo, orbital warnings and the coin balance. At touchdown the pilot needs closure and the next action. In open space the pilot needs a bearing and room to look. Give each state its own information priority.

## 2. Diagnose feel with a pilot's hands

Pick a distant gate. Start at cruise. Make a small turn, reverse it, release, then brake while holding the new heading. Repeat with the steering thumb landing near the rim. Mark the first frame the result differs from what your hand expected.

| Symptom | Separate these causes | First comparison |
|---|---|---|
| A touch kicks the nose sideways | Origin placement, stale input, early takeover | Touch and lift without moving. Check neutral steering and the autopilot state. Then replay equal displacements from two origins. |
| The ship keeps drifting after release | Held input, intended angular inertia, camera follow | Compare the sampled command, simulated angular rate and camera orientation on the same timeline. A neutral command can coexist with a moving hull. |
| A bank changes speed | Right-side input crossing channels, changing apparent speed from FOV | Watch throttle, velocity and FOV independently. Cross the throttle area while roll owns that pointer. |
| The view jumps after resume | Lost pointer, invalid elapsed time, stale spring target | Pause mid-turn, rotate, resume and inspect the first two poses. Repeat after a gate crossing. |

Trace [pointer ownership](../src/platform/touch.js) → [input sampling](../src/platform/input.js) → [flight](../src/flight.js) → [interpolation](../src/sim/clock.js) → [camera](../src/view/camera.js). Change the first stage that diverges. Extra camera smoothing can hide a bad sample while making every valid command feel late.

Run the maneuver in **07** for a baseline, **04** for fine lateral correction and **09** for a slower turn. Keep the same physical gesture consistent across devices. Preserve differences authored in the [fleet profiles](../src/world/fleet.js). Test **03** for braking distance and **12** for sightlines from the offset seat.

## 3. Give the pilot a way to judge distance

A pilot can tell how far they have traveled when some things stay recognizable and others pass by. Give them three references during a low pass.

| Distance | What carries the impression | What gives away the illusion |
|---|---|---|
| Far | Stable stars and a planetary limb whose curvature changes with position | Dragging the entire star field sideways to suggest speed |
| Middle | A coastline, storm, station or ridge that can be found again on a return pass | Detail that follows the camera or changes identity on a bank |
| Near | Ring ice, a passing craft, cloud shadows below the hull and changing reflections | Screen-space streaks continuing through a stop or a reflection from the wrong body |

**The coast test.** Pick one headland on Kepler. Pass it, turn and return. Freeze weather time in a QA run, then repeat with weather running. The land should stay recognizable in both. Cloud and shadow should travel together with a separation consistent with the sun. A change in camera angle can move a specular highlight. It should leave the coastline where it was. Check the same location across the day/night boundary for inverted or displaced light masks.

**The scale test.** Look at the ship at its actual phone size. Start by reading the silhouette, then the two or three largest material boundaries, then moving hardware. A tiny bevel that disappears at chase distance may still earn its cost in the hangar. Judge it in the view where it is meant to matter. Use a matched Blender render to diagnose geometry or materials. Check the exported model in the moving browser camera before accepting the change.

## 4. Read a shader comparison critically

| Incoming Vesper | Low-orbit preview |
|---|---|
| ![Earlier stippled gas bands](orbit/neonmobile-vesper.webp) | ![Smoother cloud layers with long streaks](orbit/w2phone-vesper.webp) |

Look above the right engine and follow the bands toward the limb. The earlier view has a grainy repeating pattern. In the preview the broad bands read more clearly, but long streaks pull the eye toward the horizon. The drawing buffers differed. Treat these frames as leads. Recreate them at matched resolution, time, sun and camera before assigning cause.

**A useful experiment in [planets.js](../src/view/planets.js).** Capture the normal view. In a temporary diagnostic variant of `lowerDeck`, bypass only the cyclone displacement applied to `q.yz`. Repeat the same slow bank. If the streaks persist, restore the warp and inspect the contribution from the underlying bands, texture footprint and relief gradient separately. If the streaks follow the warp, inspect a grid carried through the same transform. Look for compressed or stretched cells around the eye. Check the opposite hemisphere before keeping a local fix.

Use this approach across the system. On Umbra, isolate the light across a shelf edge before adding noise to the rock. On Rime, watch a fracture travel toward the limb until it becomes smaller than a pixel. Fade unresolved contrast before it starts to sparkle. View every world at normal speed, then pause to investigate what drew your eye.

## 5. Make different systems describe the same event

![Earlier flight guide showing the collector streams and wing pods](../guide/gcoin-transfer.webp)

This older frame is useful for reading the transfer path. Use the [current guide](../guide/FLIGHT.md) for the controls. A good pickup lets the player understand where the cargo went and whether it is safe.

| Beat | Picture and sound | Engineering check |
|---|---|---|
| Acquire | A visible lock and a cue that leaves the engine readable | Fly just outside range, then skim too fast. A partial approach must remain distinguishable from success. |
| Transfer | The stream travels to the actual collector hardware. The sound follows progress. | Roll midway through a pickup in 09 and 12. Inspect both endpoints in ship space. Break contact and watch the response. |
| Aboard | One confirmation, then the upper-left readout acknowledges cargo | Check a single state change against the visual and audio timing. A late animation must never award a second pickup. |
| Banked | A distinct receipt at the station | Compare the secured balance after an offline restart. Check that reduced motion and silent play still communicate the outcome. |

**Apply the same timing discipline to gates.** Watch a crossing muted. Identify the last moment the pilot can turn away, the handover and the moment they can steer again. Then listen without the picture. Can you hear the approach, release and return of the engine? Bring the two tracks together. If the arrival is hard to read, first try shortening the effect that masks it. Check the first 30 frames after exit and the first manual correction. Keep the action synchronized to simulation state under uneven frame delivery.

## 6. Spend compute where it buys conviction

A stalled turn is a visual defect. At 60 Hz a 100 ms gap consumes about six refresh intervals. The [incoming emulated phone trace](orbit/base-phone.json) shows a 16.8 ms p95 inside the last transit and a 100 ms maximum just after it. Both readings can be true. The pilot experiences the whole crossing.

| Observation | Cheap comparison | What the result can tell you |
|---|---|---|
| First interaction hitches | Cold start, silent start, then already-unlocked sound with the same first maneuver | A difference points toward activation work. Inspect a trace before blaming the mixer. |
| A bank slows as the planet fills the frame | Repeat at two fixed drawing-buffer sizes with identical geometry | Sensitivity to pixel count points toward shading, overdraw or bandwidth. Inspect individual passes next. |
| A brief stall follows a resize | Repeat at the same fixed scale and inspect allocation timing | The baseline changed size at frame 542 and stalled at 543. This is a correlation to investigate. |
| Performance fades over minutes | Repeat a fixed route after warming up. Track frame times, scale, textures and memory. | Separate accumulation from scene complexity. A laptop viewport cannot establish a phone's thermal behavior. |

Keep one change per comparison. If the cheaper version wins, spend the savings only where a pilot can see or feel the difference. For mobile, protect steering response, the hull outline, the target and the planet's largest forms first. Use the existing adaptive policy and measure any change in recovery. Keep the hard engineering rules in [AGENTS.md](../AGENTS.md).

## 7. Generate an original idea from a pilot decision

When the scene feels empty, ask **what could I notice here that would change where I fly?** Produce three answers to the same question. Try one by removing an obstruction, one by connecting existing systems and one that would require new art. Judge all three by pilot choice, coherence, cost and the ease of proving the idea wrong.

**Creative sketch for a later review · finding the ring gap**

| Approach | First experiment | Reason to drop it |
|---|---|---|
| Reveal what exists | At a fixed approach, briefly suppress secondary labels in a QA capture. See whether the gap becomes readable. | The pilot still cannot distinguish the gap, or loses essential navigation. |
| Connect existing motion | Stage an existing courier crossing the gap. Watch whether its path gives scale and draws the eye to the opening. | Pilots follow the courier as a required objective or it appears to fly through solid material. |
| Add a landmark | Block out a pair of distant survey reflectors framing the passage. Test their spacing in a bank before commissioning art. | They imply another jump gate or disappear at phone resolution. |

I would test the first two before spending on a model. They answer different questions about visibility and movement. A successful discovery should remain optional. Keep the current handoff's fixes ahead of new features.

**Using creative tools well.** Give each tool one uncertainty to resolve. For Blender or Modal, send the hull ID, physical scale, camera angle, sun direction, intended screen size and one material question. For a Flow reference, ask for a continuous take with a visible reference point. A useful prompt for the owner to relay if motion direction is still disputed follows.

> Original orbital flight study, one uninterrupted eight-second rear chase shot in wide landscape. A pearl ceramic survey craft with twin blue-white engines stays low in frame. A pale gas giant fills the right side. Hold two seconds on a thin dark gap between two bright rings. Bank gently toward it for four seconds as nearby ice crosses faster than the distant cloud bands. Level out for two seconds. Keep the same craft geometry, focal length and sunlight direction throughout. No cuts, captions, HUD or speed lines. The question is whether the opening stays legible through the bank.

Use the result to discuss timing. Reproduce the successful behavior in real 3D and compare it with a player-controlled pass.

## 8. Know when to keep a change

Watch the candidate first at normal speed, with sound, at phone size. Watch again muted. Swap the order of the two versions. Inspect the most difficult moment frame by frame. Finally, deliberately do the unexpected thing. Reverse the bank, leave halfway through collection, cancel the map gesture or brake just before the gate.

**Keep** a change when its benefit survives ordinary play and the difficult case. **Revise** it when it improves the hero frame but hides the next decision. **Revert** it when the problem moves somewhere worse or comparable evidence shows no useful improvement.

Leave a short record that the next engineer can challenge.

~~~text
Pilot action and intended experience
Build, renderer, viewport, tier, buffer and route
First visible failure and timestamp
Two explanations and the experiment that separated them
Chosen change, rejected alternative and cost
Matched evidence, counterexample and remaining uncertainty
Next decision that needs the owner
~~~

If time gets tight, preserve the clearest counterexample, a runnable build and the next discriminating test. That is enough for someone else to resume without repeating the investigation.
