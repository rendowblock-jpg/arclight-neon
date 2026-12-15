# Content, progress and continuity

## A first slice with a measurable answer

Use handoff/expedition.json as a **design fixture**. It is independent of the current game. It preserves the existing gate positions, yaw and uniform scales. Station and survey coordinates are proposals. The Nacre anchor names are deliberate unresolved references until an artist and the terrain system agree on physical sites. The fixture checker validates the graph. A shipping content compiler must fail unresolved anchors.

Create a registry with separate schemas for sector, body, gate link, place, signal, dock, encounter, route, event, string key and pack. Use stable IDs forever. Freeze units, canonical axes and defaults at ingest. Replace modulo routing with explicit destination IDs, a validated arrival anchor and a safe recovery anchor. Derive reverse links explicitly. Do not infer a map edge from a mesh name. Alias retired IDs through a versioned migration table.

**Kepler example.** At [0,0,0] and [1700,300,680] metres the proposed relay at [2400,360,-3900] yields about 23.20° between bearing rays. This is idealized geometry. Prove both sightlines and staging points against the actual generated asteroid field before approving placement. Adjust authored locations before weakening the geometry test.

- Start with a 6° pointing cone, clear sight and a continuous 240 simulation ticks at 120 Hz. Permit reacquisition after departure. Store origin, normalized direction, signal ID, frame, acquisition tick and uncertainty. Require at least 350 m separation and a 12–155° ray angle. Give immediate feedback for low separation, out-of-range, overspeed or occlusion. Gate interaction and survey must never compete for the same command.
- For rays p + su and q + tv in a common frame, minimize squared separation with unit vectors. Set w = p − q, b = u·v, d = u·w and e = v·w. Solve s = (be − d)/(1 − b²) and t = (e − bd)/(1 − b²). Reject near-zero denominators, non-finite values and negative distances. Use the closest-point midpoint. Reject large residuals according to the sensor uncertainty. Unit-test the idealized fix to within 1 cm. Moving targets need tick-aligned compensation or another sample.
- Move within 180 m at no more than 12 m/s relative speed. Traverse a 45° arc relative to the relay while it remains visible. Preserve partial inspection progress if occluded. Replay the double timestamp in captions, sound and Echo. Plot Meridian immediately. A guided approach exposes why guidance changes speed.
- At a stable dock, transmit the recording with one confirmation. Commit the log, repair flag and Shepherd Gap chart hint as one logical operation. A hint reveals the destination lead. It never awards the Vesper discovery. Repeated delivery returns the original receipt.

| Stable mission state | Valid event | Next state | Interrupt and reload |
| --- | --- | --- | --- |
| Available | Sample accepted | One bearing | Restore first valid bearing and suggest a lateral move |
| One bearing | Valid second fix | Located | Reject duplicates. Restore the fix in its source frame |
| Located | Close inspection completed | Recorded | Restore a safe stand-off location and route to Meridian |
| Recorded | Dock clearance, capture and transmit | Filed | If write fails, stay Recorded and allow retry or export |
| Filed | Revisit or re-deliver | Filed | Show restored beacon and original receipt, add no duplicate |

**World logic.** Each site has one authoritative state machine. Rendering subscribes to world deltas. Mission updates consume ordered semantic events. An aborted approach cannot grant discovery. A completed recording can travel to another sector and return. The three critical site receipts reveal the final replay. All nine unlock its alternate track without replacing a prior receipt.

## Authoring and validation

1. **Block out first.** Place station axis, docking approach volume, lights, target, two sample points, hazard proxies and three safe spawns in a debug view. Include a route ribbon, occlusion inspection, speed cones, clearance and seed display. Keep debug tools out of release builds.
2. **Compile.** Validate units, ranges, finite numbers, normalized rotations, unique IDs, reachable graphs, cross-references, missing translations, bounding boxes, required LODs, missing credits and per-pack size. Run path clearance against static terrain and named moving actors at representative times. Unknown user-provided fields cannot become HTML or executable code.
3. **Review motion.** Fly in both directions by hand and assistance. Photograph the approach, overshoot, dock, departure and revisit at the same scene tick. Test visits out of intended order. Require a real visible change and a readable clue before adding polish.
4. **Package.** Each asset carries source, creator, license, modification, import preset, unit scale, pivot, content hash and destination. Mesh export checks UVs, tangents, collision proxy, silhouette and bounds. Bake repeatable derived files with versioned tools. Include provenance for synthetic material. A pack without rights evidence stays out of a release.
5. **Scale selectively.** Expand the first Kepler slice into the remaining eight discoveries only after players understand the core observation. Each new site changes at least one of the navigation, timing, reference-frame or deduction challenges. A simple reskin fails content review.

## Durable saves and recovery

Use a stable HTTPS origin for the expanded edition, IndexedDB for local state, immutable content by hash and explicit portable export. The current offline file remains useful as a standalone demo. Browsers leave [file URL storage behavior undefined](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). Always provide export and a visible session-only status when persistence is unavailable. Never describe local storage as a backup.

Proposed data shape, with names illustrative and arrays shortened for readability.

```json
{
  "format": "arclight.voyage",
  "schema": 1,
  "content": "kr-slice.1",
  "generator": 1,
  "slot": "pilot-01",
  "revision": 17,
  "worldTick": 75600,
  "anchor": {"id":"kepler.meridian","kind":"docked","sector":"kepler"},
  "vessel": {"hull":"arclight-07","charge":0.84,"assist":true},
  "signals": {"kepler.silent-relay":{"state":"filed"}},
  "receipts": ["kepler.silent-relay.v1"],
  "deltas": ["repair-relay"],
  "hints": ["vesper.shepherd-gap"]
}
```

- Serialize the stable world state, never DOM, GPU handles, partially executed effects, inputs held at shutdown or raw scene objects. Store settings and bindings separately. Checkpoint discoveries, confirmed transactions and safe locations. While free-flying, debounce periodic saves and retain the last safe anchor. Report pending, saved, failed or temporary status accurately.
- Save one immutable generation and its head pointer in a read/write transaction with an expected revision. Compute integrity before opening the transaction. Keep the previous two valid revisions. Read back the committed generation before showing success. A second tab seeing a revision mismatch stops writing and offers to reload or fork. Never overwrite a newer slot silently.
- For travel, persist a stable departure and a pending intent with a unique transition ID. Prepare and verify the destination, then atomically commit the arrival and clear the intent. A crash before that commit recovers the departure. After commit it recovers the arrival exactly once. Apply the same pattern to docking and mission delivery. Never resume in the middle of a collider or an unloaded cell.
- During migration, validate prior versions, run pure one-version steps, check references and optionally preview the result. Write a new slot, compare facts and keep the original intact. Refuse future schemas gracefully. Recovery priority is valid current, previous valid, imported backup, then a user-confirmed fresh start. Never auto-wipe.
- Export a versioned JSON envelope and checksum with a separate date and a summary. Validate byte limit, nesting, count, types, IDs, state combinations, finite values, anchors and checksum on import. Proposed limits are 4 MiB per save excluding optional replay and 32 levels of nesting. Test malformed files, huge arrays, duplicates, unknown IDs, hostile property names, interrupted imports and missing packs. A checksum detects accidental changes and does not prove who created the file.
- Record only a bounded in-world flight ribbon for the finale. Sample poses at 5 Hz during designated windows, decimate older segments, tie every point to a sector and never export personal device data with it. Full debugging replays are optional local artifacts with explicit consent before sharing.

## Content residency and offline operation

Run the expanded client under HTTPS or localhost for local development. [Service worker installation](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) supports the offline cache. Keep a small shell and Kepler starter pack, then offer the complete set for offline play with size and progress. Preserve direct launch of the known standalone edition independently.

| Condition | Required behavior |
| --- | --- |
| First visit | Show a working lightweight scene and a clear status for remaining assets. Verify collision, nav, sound fallback and essential control resources before handing over. |
| Pack missing | Map marks unavailable routes. Offer download, retry or return. Never charge progress for a route the client cannot load. |
| Connection interruption | Resume by immutable chunk hash. Keep the last complete set active. Verify bytes, hashes and schema before a manifest pointer switch. |
| Storage pressure | Check estimates, surface the shortfall and offer to remove optional packs. Keep saves separate. Handle [quota and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) even after a successful estimate. |
| Update during flight | Download to staging only. Switch at a safe session boundary after save verification and explicit reload. Keep previous assets while older tabs can still need them. |
| Rollback | Pin matching shell, packs and generator. If the previous reader cannot consume the new schema, restore a compatible generation in a separate recovery slot. Retain the newer progress for a forward fix. |

Keep the minimum meaningful fallback playable. A player who has downloaded the expedition can launch, fly, land, file a discovery, close and resume offline. Prove that exact sequence with network disabled and repeat after simulated pack corruption. Maintain a separate clean profile to test first installation and denial paths.
