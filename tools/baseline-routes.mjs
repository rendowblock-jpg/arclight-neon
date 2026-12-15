import { writeFile, mkdir } from 'node:fs/promises'
import { Flight, worlds, routes, MAX, BOOST, DURATION } from '../src/flight.js'

const hz = 120
const dt = 1 / hz

function runRoute(sector, gateIndex) {
  const events = []
  const f = new Flight(e => events.push({ e, t: +(steps * dt).toFixed(4) }))
  let steps = 0
  f.reset(sector)
  f.select(gateIndex)
  const expectedDest = f.dest()
  f.autopilot(true)
  while (!f.jump && steps < 40 * hz) {
    f.tick(dt)
    steps++
  }
  const entryTicks = steps
  const entryPos = f.pos.toArray().map(n => +n.toFixed(3))
  const entrySpeed = +f.speed.toFixed(3)
  let post = 0
  while (f.jump && post < Math.ceil((DURATION + 1) * hz)) {
    f.tick(dt)
    steps++
    post++
  }
  return {
    from: worlds[sector].name,
    to: worlds[expectedDest].name,
    actualDest: worlds[f.sector].name,
    gateIndex,
    entryTicks,
    entrySeconds: +(entryTicks * dt).toFixed(4),
    entryPos,
    entrySpeed,
    jumps: f.jumps,
    events
  }
}

function runManualProfile() {
  const f = new Flight()
  for (let i = 0; i < 2 * hz; i++) f.tick(dt, { thrust: 1 })
  const afterThrust = { speed: +f.speed.toFixed(3), pos: f.pos.toArray().map(n => +n.toFixed(3)) }
  for (let i = 0; i < 2 * hz; i++) f.tick(dt, { boost: true })
  const afterBoost = { speed: +f.speed.toFixed(3), charge: +f.charge.toFixed(4), pos: f.pos.toArray().map(n => +n.toFixed(3)) }
  for (let i = 0; i < 2 * hz; i++) f.tick(dt, { brake: true })
  const afterBrake = { speed: +f.speed.toFixed(3), throttle: +f.throttle.toFixed(4), pos: f.pos.toArray().map(n => +n.toFixed(3)) }
  return { hz, MAX, BOOST, afterThrust, afterBoost, afterBrake }
}

const report = {
  capturedAt: new Date().toISOString(),
  hz,
  routes: worlds.flatMap((_, s) => routes[s].map((__, g) => runRoute(s, g))),
  manual: runManualProfile()
}

await mkdir('worklog', { recursive: true })
await writeFile('worklog/a03-baseline-routes.json', JSON.stringify(report, null, 2) + '\n')
console.log('Saved worklog/a03-baseline-routes.json with', report.routes.length, 'routes.')
