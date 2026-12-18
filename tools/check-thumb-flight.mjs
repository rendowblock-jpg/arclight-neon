// node tools/check-thumb-flight.mjs [Arclight.html]
// Real CDP input streams in a touch emulation context. No phone GPU claims.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { NACRE_CENTER, NACRE_SECTOR_INDEX } from '../src/world/nacre-terrain.js'

const dir = 'review/thumb-flight'
await mkdir(dir, { recursive: true })
const url = pathToFileURL(resolve(process.argv[2] || 'Arclight.html'))
url.search = 'qa=1&nosw=1'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
const page = await browser.newPage({
  viewport: { width: 760, height: 277 }, isMobile: true, hasTouch: true,
  deviceScaleFactor: 2, offline: true
})
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
page.on('request', req => { if (/^https?:/.test(req.url())) errors.push(req.url()) })
const cdp = await page.context().newCDPSession(page)
const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
const shot = name => page.screenshot({ path: dir + '/' + name + '.png' })
const throttle = () => page.evaluate(() => window.__ARCLIGHT_QA__.flight.throttle)
const left = '#steerPad'
const right = '#drivePad'
const roll = '#rollPad'
const actions = ['map', 'pilot', 'view', 'echo'].map(key => '#actions [data-action="' + key + '"]')
const echo = actions[3]

// Verify the simulation's actual commands, independently of the pad artwork.
async function expectAxes(yaw, pitch, roll) {
  await page.waitForFunction(([y, p, r]) => {
    const { rcs } = window.__ARCLIGHT_QA__.flight
    return Math.sign(rcs.yaw) === y && Math.sign(rcs.pitch) === p && Math.sign(rcs.roll) === r
  }, [yaw, pitch, roll], { timeout: 5000 })
}

async function expectReleased() {
  await expectAxes(0, 0, 0)
  assert.equal(await page.locator('#touch .engaged').count(), 0)
  // Throttle is a persistent setting. Only its rate of change should reset.
  const held = await throttle()
  const tick = await page.evaluate(() => window.__ARCLIGHT_QA__.clock.totalTicks)
  await page.waitForFunction(t => window.__ARCLIGHT_QA__.clock.totalTicks > t + 24, tick)
  assert.equal(await throttle(), held, 'thrust command latched after release')
}

async function startPair(channel = right) {
  const pair = await page.evaluate(pads => pads.map((sel, i) => {
    const pad = document.querySelector(sel)
    const b = pad.getBoundingClientRect()
    const x = b.x + b.width / 2, y = b.y + b.height / 2
    if (!pad.contains(document.elementFromPoint(x, y))) throw Error(sel + ' center obstructed')
    return { id: i + 1, x, y }
  }), [left, channel])
  const move = d => pair.map(({ id, x, y }) => ({ id, x: x + d, y: y - d }))
  await touch('touchStart', ...move(0))
  await page.waitForFunction(() => document.querySelectorAll('#touch .thumb.engaged').length === 2)
  // Deliberate diagonal input must only engage the selected rocker axis.
  const points = move(18)
  await touch('touchMove', ...points)
  await expectAxes(1, 1, channel === roll ? -1 : 0)
  return points
}

async function inspectLanding(width, height) {
  await page.setViewportSize({ width, height })
  await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height])
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  await shot('rim-' + width + 'x' + height)
  const result = await page.evaluate(selectors => {
    const failures = []
    const boxes = selectors.map(sel => {
      const el = document.querySelector(sel)
      const b = el.getBoundingClientRect()
      if (b.width < 1 || b.height < 1 || b.left < -1 || b.top < -1 ||
          b.right > innerWidth + 1 || b.bottom > innerHeight + 1) failures.push(sel + ' missing or clipped')
      if (el.matches('button,.thumb')) {
        if (b.width < 44 || b.height < 44) failures.push(sel + ' smaller than a 44px target')
        for (const [u,v] of [[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]]) {
          if (!el.contains(document.elementFromPoint(b.x + b.width * u, b.y + b.height * v))) {
            failures.push(sel + ' obstructed at ' + u + ',' + v)
          }
        }
      }
      return b
    })
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j]
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
          failures.push(selectors[i] + ' overlaps ' + selectors[j])
        }
      }
    }
    const canvas = document.querySelector('#space')
    return { buffer: [canvas.width, canvas.height], failures }
  }, [left, right, roll, ...actions, '#contextAction', '#echoBar', '#approachHud', '#instruments', '#scanner',
    '[data-hold="ShiftLeft"]', '[data-hold="Space"]'])
  console.log(width + 'x' + height + ' DPR 2', result)
  return result.failures.map(message => width + 'x' + height + ' ' + message)
}

try {
  page.setDefaultTimeout(12000)
  await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await page.waitForFunction(() => document.body.dataset.ready === 'true' && !document.querySelector('#loading'),
    null, { timeout: 90000 })
  await shot('launch')
  const [steer, drive] = await startPair()
  await page.waitForFunction(() => window.__ARCLIGHT_QA__.flight.throttle > .01)
  const commands = await page.evaluate(() => window.__ARCLIGHT_QA__.flight.rcs)
  for (const k of ['pitch', 'yaw']) assert.ok(Math.abs(commands[k]) < .95, k + ' should be analog')
  assert.equal(Math.abs(commands.roll), 0, 'throttle stroke leaked into roll')
  await shot('two-hands')

  // End one ID at a time. Sending an empty end list lifts every finger.
  await touch('touchEnd', steer)
  await expectAxes(0, 0, 0)
  const setting = await throttle()
  await page.waitForFunction(t => window.__ARCLIGHT_QA__.flight.throttle > t, setting)
  await touch('touchEnd', drive)
  await expectReleased()

  const cruise = await throttle()
  const [, rolling] = await startPair(roll)
  const bank = await page.evaluate(() => window.__ARCLIGHT_QA__.flight.rcs.roll)
  assert.ok(bank < 0 && bank > -.95, 'roll should be analog')
  await shot('roll')
  assert.equal(await throttle(), cruise, 'roll stroke changed cruise setting')
  await touch('touchEnd', rolling)
  await expectAxes(1, 1, 0)
  await touch('touchCancel')
  await expectReleased()
  await startPair()
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expectReleased()
  await touch('touchEnd')
  await startPair()
  await page.setViewportSize({ width: 390, height: 844 })
  await expectReleased()
  await touch('touchEnd')
  await startPair()
  await touch('touchCancel')
  await expectReleased()
  console.log('Independent hands, cancellation, blur and rotation passed', commands)

  // A pilot can release power and reach Boost or Brake without letting go of steer.
  for (const key of ['ShiftLeft', 'Space']) {
    const points = await page.evaluate(k => ['#steerPad', '[data-hold="' + k + '"]'].map((selector,i) => {
      const b = document.querySelector(selector).getBoundingClientRect()
      return { id:i+1, x:b.x+b.width*.5, y:b.y+b.height*.5 }
    }), key)
    await touch('touchStart', ...points)
    points[0].x += 18
    await touch('touchMove', ...points)
    await page.waitForFunction(k => {
      const f = window.__ARCLIGHT_QA__.flight
      return f.rcs.yaw>0 && (k==='Space' ? f.rcs.brake===1 && f.throttle===0 : f.boost>.1)
    }, key)
    await touch('touchEnd')
    await expectReleased()
  }

  // The smallest deck must also work after modal focus shifts and ship changes.
  await page.setViewportSize({ width: 760, height: 277 })
  for (const selector of ['#actions [data-action="map"]','nav [data-action="journal"]','nav [data-action="pause"]']) {
    await page.locator(selector).tap()
    if (selector.includes('map')) {
      const read = () => page.evaluate(() => window.__ARCLIGHT_QA__.mapCamera)
      const box = await page.locator('.al-holo-canvas').boundingBox()
      const pair = span => [-1,1].map((s,i)=>({ id:i+1, x:box.x+box.width*(.5+s*span), y:box.y+box.height*.54 }))
      const initial = await read()
      await touch('touchStart', ...pair(.07))
      await touch('touchMove', ...pair(.18))
      const zoom = await read()
      assert.equal(zoom.contacts,2)
      assert.ok(zoom.distance < initial.distance)
      assert.equal(zoom.yaw,initial.yaw)
      await touch('touchCancel')
      const after = await read()
      assert.equal(after.contacts,0)
      assert.equal(after.selectedTargetId,initial.selectedTargetId)
      console.log('Map pinch and cancellation passed')
    }
    await page.locator('dialog[open] [aria-label="Close"]').tap()
    await startPair()
    await touch('touchEnd')
    await expectReleased()
  }
  for (const id of ['03','12','07']) {
    await page.locator('nav [data-action="fleet"]').tap()
    await page.locator('[data-craft="' + id + '"]').tap()
    await page.locator('#craftFly').tap()
    await page.waitForFunction(key => {
      const { scene, flight } = window.__ARCLIGHT_QA__
      return !document.querySelector('dialog').open && flight.craft.id === key &&
        scene.activeShip.craft.id === key && scene.activeShip.isHeroLoaded()
    }, id)
    await startPair()
    await shot('thumbs-' + id)
    await touch('touchEnd')
    await expectReleased()
  }
  console.log('Touch map, journal, pause, hangar and steering in 03, 12 and 07 passed')

  // Sweep the camera across Meridian Station on narrow landscape viewports so
  // #stationMarker sweeps past #scanner and touch controls with zero overlap.
  for (const [w, h] of [[760, 277], [844, 390]]) {
    await page.setViewportSize({ width: w, height: h })
    await page.waitForFunction(([W, H]) => innerWidth === W && innerHeight === H, [w, h])
    const arcIssues = await page.evaluate(async () => {
      const q = window.__ARCLIGHT_QA__
      const waitDraws = count => new Promise(res => {
        let seen = 0
        const orig = q.scene.draw
        q.scene.draw = function(...a) {
          const r = orig.apply(this, a)
          if (++seen >= count) { q.scene.draw = orig; res() }
          return r
        }
      })
      const st = q.flight.pos.clone().set(-3360, 1460, -7940)
      const baseDir = st.clone().normalize()
      const right = baseDir.clone().cross({ x: 0, y: 1, z: 0 }).normalize()
      const up = right.clone().cross(baseDir).normalize()
      const safeSelectors = ['#scanner', '#instruments', '#steerPad', '#drivePad', '#rollPad', '#actions', 'nav', '[data-hold="ShiftLeft"]', '[data-hold="Space"]']
      const issues = []
      let sawRight = 0, sawLeft = 0, sawHidden = 0
      for (const yaw of [-1.05, -0.82, 0, 0.65, 0.78, 1.05]) {
        const look = baseDir.clone().addScaledVector(right, yaw).addScaledVector(up, 0.24).normalize().multiplyScalar(5000)
        q.teleport(0, [0, 0, 0], look.toArray())
        await waitDraws(2)
        const m = document.querySelector('#stationMarker')
        if (!m || m.hidden) { sawHidden++; continue }
        if (m.classList.contains('side-left')) sawLeft++
        else if (!m.classList.contains('compact')) sawRight++
        const mb = m.getBoundingClientRect()
        if (mb.width < 1 || mb.height < 1) continue
        for (const sel of safeSelectors) {
          const el = document.querySelector(sel)
          if (!el || el.hidden) continue
          const ob = el.getBoundingClientRect()
          if (ob.width < 1 || ob.height < 1) continue
          if (Math.min(mb.right, ob.right) - Math.max(mb.left, ob.left) > 1 &&
              Math.min(mb.bottom, ob.bottom) - Math.max(mb.top, ob.top) > 1) {
            issues.push(`yaw ${yaw} #stationMarker overlaps ${sel}`)
          }
        }
      }
      return { sawRight, sawLeft, sawHidden, issues }
    })
    assert.ok(arcIssues.sawRight + arcIssues.sawLeft > 0, w + 'x' + h + ' station marker sweep saw no visible station')
    assert.deepEqual(arcIssues.issues, [], w + 'x' + h + ' station marker overlapped HUD controls')
  }
  console.log('Station marker arc clearance passed at 760x277 and 844x390')

  // Start close to Rim so the real touch actions can engage landing assist and Echo.
  await page.setViewportSize({ width: 760, height: 277 })
  await page.evaluate(({ sector, center }) => {
    const q = window.__ARCLIGHT_QA__
    q.teleport(sector, [0, 0, 0], [0, 0, -1000])
    const p = q.mission.trackEntityById('rim-pad', q.clock.simTime).pos
    const up = p.clone().sub(center).normalize()
    const tangent = up.clone().cross({ x: 1, y: 0, z: 0 }).normalize()
    q.teleport(sector, p.clone().addScaledVector(up, 28).addScaledVector(tangent, 14).toArray(),
      p.clone().addScaledVector(tangent, -34).toArray())
  }, { sector: NACRE_SECTOR_INDEX, center: NACRE_CENTER })
  await page.waitForFunction(() => document.querySelector('#contextLabel').textContent.includes('Land Assist'))
  await page.locator(echo).tap()
  await page.locator('#contextAction').tap()
  await page.waitForFunction(() => window.__ARCLIGHT_QA__.mission.nacre.landingAssist &&
    !document.querySelector('#echoBar').hidden)
  for (const [w, h] of [[760, 277], [800, 357], [844, 390], [390, 844]]) {
    errors.push(...await inspectLanding(w, h))
  }
  await page.setViewportSize({ width: 760, height: 277 })
  await page.waitForFunction(() => window.__ARCLIGHT_QA__.mission.nacre.landed, null, { timeout: 60000 })
  await shot('touchdown')
  assert.equal(await page.locator('#speedUnit').innerText(),'m/s PAD')
  for (const sel of ['#tracker','#edge','#echoMarker']) assert.equal(await page.locator(sel).isVisible(),false)
  await page.locator('#contextAction').tap()
  await page.waitForFunction(() => !window.__ARCLIGHT_QA__.mission.nacre.landed)
  assert.deepEqual(errors, [])
  console.log('Touch landing and liftoff passed. Screenshots in', dir)
} catch (error) {
  await shot('failure').catch(() => {})
  if (errors.length) console.error(errors)
  throw error
} finally {
  await browser.close()
}
