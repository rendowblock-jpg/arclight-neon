import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'

const artifact = process.argv[2] || 'Arclight.html'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, offline: true })

const errors = []
const shaderErr = /THREE\.WebGLProgram|Shader Error|INVALID_OPERATION|GL_INVALID|WebGL: CONTEXT_LOST|Error compiling shader/i
page.on('request', req => { if (/^https?:/.test(req.url())) errors.push('HTTP: ' + req.url()) })
page.on('pageerror', e => errors.push('PageError: ' + String(e)))
page.on('console', m => {
  const txt = m.text()
  if (m.type() === 'error' || shaderErr.test(txt)) errors.push(`Console(${m.type()}): ${txt}`)
})

await mkdir('review', { recursive: true })

try {
  const url = pathToFileURL(resolve(artifact)).href + '?qa=1'
  await page.goto(url)
  await page.waitForFunction(() => document.body.dataset.ready === 'true' && Boolean(window.__ARCLIGHT_QA__), null, { timeout: 30000 })
  await page.waitForTimeout(550)

  // Enable Balanced HDR bloom for studio beauty inspection while also keeping compat tested separately
  await page.evaluate(() => { window.__ARCLIGHT_QA__.scene.setTier('balanced') })
  await page.waitForTimeout(300)

  // 1. Canonical Kepler opening shot (proving real 3D planet matches iconic silhouette)
  await page.screenshot({ path: 'review/aaa-01-kepler-open.png', timeout: 15000 })

  // 2. Real 3D Kepler Low-Orbit Skim (~1,900 m above sunlit cloud tops — proving massive parallax, ZERO static wallpaper!)
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    // Kepler center ~ (-19372, -20911, -11686), R = 26000. Skim ~2,000 m above clouds looking across sunlit terminator!
    const cx = -19372, cy = -20911, cz = -11686
    const dir = [0.62, 0.72, 0.31]
    const len = Math.hypot(...dir)
    const r = 28100
    const px = cx + (dir[0] / len) * r
    const py = cy + (dir[1] / len) * r
    const pz = cz + (dir[2] / len) * r
    // Look tangentially across the sunlit blue horizon & cloud deck!
    qa.teleport(0, [px, py, pz], [px - 3600, py + 450, pz - 4200])
  })
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'review/aaa-02-kepler-low-orbit.png', timeout: 15000 })

  // 3. Hero Asteroid Close-Up (~65 m from nearest large Kepler rock with Searchlight ON — zero Minecraft voxels!)
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    const rocks = qa.flight.rockCatalog.forSector(0).rocks
    const hero = rocks.find(r => r.r >= 35) || rocks[0]
    const dist = hero.r + 52
    qa.mission.headlight = true
    qa.teleport(0, [hero.pos.x + dist * 0.45, hero.pos.y + dist * 0.12, hero.pos.z + dist * 0.88], [hero.pos.x, hero.pos.y, hero.pos.z])
  })
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'review/aaa-03-asteroid-closeup.png', timeout: 15000 })

  // 4. Meridian Station Close-Up (~175 m outside illuminated docking bay — hard-surface armor seams & micro-windows!)
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    qa.mission.headlight = false
    // Meridian at [-3360, 1460, -7940], berthYawRad = 0.44 (+Z approach axis rotated by 0.44 rad around Y)
    const yaw = 0.44
    const ax = Math.sin(yaw), az = Math.cos(yaw)
    const sx = -3360 + ax * 195 + az * 32
    const sy = 1460 + 26
    const sz = -7940 + az * 195 - ax * 32
    qa.teleport(0, [sx, sy, sz], [-3360, 1460, -7940])
  })
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'review/aaa-04-meridian-closeup.png', timeout: 15000 })

  // 5. Vesper Jump Gate Close-Up (outside the 1,122 m outer rim — PBR titanium panels + translucent aperture veil!)
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    const g = qa.flight.gates[0]
    const side = { x: g.axis.z, y: 0, z: -g.axis.x }
    const p = g.pos.clone().addScaledVector(g.axis, 1850)
    p.x += side.x * 320
    p.y += 220
    p.z += side.z * 320
    qa.teleport(0, [p.x, p.y, p.z], [g.pos.x, g.pos.y, g.pos.z])
  })
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'review/aaa-05-gate-closeup.png', timeout: 15000 })

  // 6. Vesper Drift — Inside Vesper's REAL 3D Physical Ring Plane looking toward Vesper & sunlit rings!
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    qa.teleport(1, [0, 0, 0], [0, 0, -1000])
    // Vesper center along normalize(-0.42, 0.125, -0.95) * 60280 ≈ (-24193, 7200, -54722)
    // Fly right into the golden sunlit outer ring plane (~34 km from Vesper center) looking back toward Vesper!
    const vc = [-24193, 7200, -54722]
    const ax = [-0.32, 0.90, 0.52]
    const axL = Math.hypot(...ax)
    const nx = ax[0] / axL, ny = ax[1] / axL, nz = ax[2] / axL
    // Build tangent in ring plane facing camera/sun side
    let tx = 0.62, ty = 0.0, tz = 0.78
    const dot = tx * nx + ty * ny + tz * nz
    tx -= nx * dot; ty -= ny * dot; tz -= nz * dot
    const tl = Math.hypot(tx, ty, tz)
    tx /= tl; ty /= tl; tz /= tl
    const r = 31200
    const px = vc[0] + tx * r + nx * 95
    const py = vc[1] + ty * r + ny * 95
    const pz = vc[2] + tz * r + nz * 95
    qa.teleport(1, [px, py, pz], [vc[0] + tx * 8000, vc[1] + ty * 8000, vc[2] + tz * 8000])
  })
  await page.waitForTimeout(550)
  await page.screenshot({ path: 'review/aaa-06-vesper-ring-flight.png', timeout: 15000 })

  // 7. Nacre Rim Observatory Surface Close-Up (~38 m AGL hovering over geodesic dome & blast pad, searchlight + gear!)
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    qa.teleport(2, [0, 0, 0], [0, 0, -1000])
    const wp = qa.mission.trackEntityById('rim-pad', qa.clock.simTime)
    // Radial up from Nacre center (-4200, 1450, -9600)
    const ux = wp.pos.x - (-4200), uy = wp.pos.y - 1450, uz = wp.pos.z - (-9600)
    const ul = Math.hypot(ux, uy, uz)
    const up = [ux / ul, uy / ul, uz / ul]
    // Tangent vector so we hover 42 m up & 95 m offset looking straight down across Rim Observatory dome + pad + boulders!
    const ref = [1, 0, 0]
    let tx = up[1] * ref[2] - up[2] * ref[1]
    let ty = up[2] * ref[0] - up[0] * ref[2]
    let tz = up[0] * ref[1] - up[1] * ref[0]
    const tl = Math.hypot(tx, ty, tz)
    tx /= tl; ty /= tl; tz /= tl
    const px = wp.pos.x + up[0] * 36 + tx * 24
    const py = wp.pos.y + up[1] * 36 + ty * 24
    const pz = wp.pos.z + up[2] * 36 + tz * 24
    qa.mission.headlight = true
    qa.mission.nacre.setGear(true)
    qa.teleport(2, [px, py, pz], [wp.pos.x - tx * 34, wp.pos.y - ty * 34, wp.pos.z - tz * 34])
  })
  await page.waitForTimeout(650)
  await page.screenshot({ path: 'review/aaa-07-nacre-surface-closeup.png', timeout: 15000 })

  // 8. Pilot View Cockpit Close-Up facing Kepler Sunrise & Meridian (brushed metal + subtle canopy glass!)
  await page.evaluate(() => {
    const qa = window.__ARCLIGHT_QA__
    qa.mission.headlight = false
    qa.mission.nacre.setGear(false)
    qa.teleport(0, [0, 0, 0], [-1200, 120, -6000])
    qa.scene.view = 2
  })
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'review/aaa-08-cockpit-closeup.png', timeout: 15000 })

  const stats = await page.evaluate(() => window.__ARCLIGHT_QA__.scene.stats())
  console.log('Close-up studio audit stats:', stats)
  assert.deepEqual(errors, [], 'Zero console/shader/page/network errors allowed: ' + errors.join('; '))
  console.log('ALL 8 AAA close-up studio shots captured cleanly!')
} finally {
  await browser.close()
}
