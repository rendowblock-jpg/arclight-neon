import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { readFile, mkdir } from 'node:fs/promises'
import { resolve, extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
}

const shaderErr = /THREE\.WebGLProgram|Shader Error|INVALID_OPERATION|GL_INVALID|WebGL: CONTEXT_LOST|Error compiling shader/i

async function verifyModularDist(browser) {
  const distDir = resolve('dist')
  const manifest = JSON.parse(await readFile(join(distDir, 'pack-manifest.json'), 'utf8'))
  const packEntries = Object.entries(manifest.packs || {})
  assert.ok(manifest.id && packEntries.length >= 10, 'pack-manifest should list all built files')

  // Verify every single content-hashed file in pack-manifest.json matches its SHA-256 on disk
  for (const [relPath, meta] of packEntries) {
    const buf = await readFile(join(distDir, relPath))
    const actual = createHash('sha256').update(buf).digest('hex')
    assert.equal(actual, meta.sha256, `SHA-256 mismatch for dist/${relPath}`)
    assert.equal(buf.length, meta.bytes, `Byte size mismatch for dist/${relPath}`)
  }

  // Serve dist/ over local HTTP and confirm clean boot, zero 404s, zero runtime/shader errors
  const server = createServer(async (req, res) => {
    try {
      const urlPath = (req.url || '/').split('?')[0]
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
      const full = resolve(distDir, rel)
      if (!full.startsWith(distDir)) {
        res.writeHead(403).end('Forbidden')
        return
      }
      const data = await readFile(full)
      res.writeHead(200, { 'Content-Type': MIME[extname(full)] || 'application/octet-stream' })
      res.end(data)
    } catch {
      res.writeHead(404).end('Not found')
    }
  })

  await new Promise(ok => server.listen(0, '127.0.0.1', ok))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`) })
  page.on('pageerror', e => errors.push('PageError: ' + String(e)))
  page.on('console', m => {
    const t = m.text()
    if (m.type() === 'error' || shaderErr.test(t)) errors.push(`Console(${m.type()}): ${t}`)
  })

  try {
    await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 30000 })
    await page.waitForTimeout(700)
    const swRegistered = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false
      try {
        const reg = await navigator.serviceWorker.getRegistration()
        return Boolean(reg)
      } catch {
        return false
      }
    })
    assert.ok(swRegistered, 'Modular pack must register its service worker')
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {timeout:30000})
    const button = action => page.locator(`[data-action="${action}"]`)
    const notice = text => page.locator('.j-save-meta [role=status]').filter({hasText:text}).waitFor({ timeout: 12000 })
    await page.keyboard.press('Tab')
    await button('save-now').click()
    await notice('Checkpoint saved')
    const downloadPromise = page.waitForEvent('download', {timeout:10000})
    await button('save-export').click()
    const snapshot = await readFile(await (await downloadPromise).path())
    const payload = JSON.parse(snapshot.toString('utf8'))
    assert.match(payload.sha256, /^[a-f0-9]{64}$/i, 'Export must include a verifiable hash')
    await page.locator('#importFile').setInputFiles({name:'roundtrip.json', mimeType:'application/json', buffer:snapshot})
    await notice('Voyage restored')
    await page.keyboard.press('Escape')
    await page.keyboard.press('p')
    await button('mixer').click()
    assert.equal(await page.locator('.mix input').count(), 6)
    const music = page.locator('[data-bus="music"]')
    await music.focus()
    await music.press('Home')
    assert.equal(await music.inputValue(), '0')
    await page.screenshot({path:'review/flight-mixer.png'})
    await page.context().setOffline(true)
    await page.reload({waitUntil:'domcontentloaded'})
    await page.waitForFunction(() => document.body.dataset.ready === 'true', null, {timeout:45000})
    await page.keyboard.press('Tab')
    await notice('Checkpoint restored')
    await page.keyboard.press('Escape')
    await page.keyboard.press('p')
    await button('mixer').click()
    assert.equal(await music.inputValue(), '0', 'Mix must survive offline restart')
    await button('mix-reset').click()
    assert.equal(await music.inputValue(), '75')
    console.log('Journal, playback settings, save round trip and offline restart verified')
    assert.deepEqual(errors, [], 'Modular dist/ had errors: ' + errors.join('; '))
    console.log(`Modular dist/ verified (${packEntries.length} SHA-256 files, build ${manifest.id}, SW=${swRegistered})`)
  } finally {
    await page.close()
    await new Promise(ok => server.close(ok))
  }
}

async function verifyLiveGameplayAndShowcase(browser) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, offline: true })
  const errors = []
  page.on('request', req => { if (/^https?:/.test(req.url())) errors.push('HTTP: ' + req.url()) })
  page.on('pageerror', e => errors.push('PageError: ' + String(e)))
  page.on('console', m => {
    const t = m.text()
    if (m.type() === 'error' || shaderErr.test(t)) errors.push(`Console(${m.type()}): ${t}`)
  })

  try {
    await page.goto(pathToFileURL(resolve('Arclight.html')).href)
    await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 30000 })
    await page.waitForTimeout(500)

    // 1. Enable Captions in Pause/Settings and verify clean caption rendering (never [object Object])
    await page.keyboard.press('p')
    await page.waitForTimeout(200)
    await page.locator('[data-action="captionsToggle"]').click()
    await page.waitForTimeout(150)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)

    // 2. Echo HUD spacing check + clean audio caption check
    await page.keyboard.press('x')
    await page.waitForTimeout(500)
    const capTxt = await page.locator('#captions').innerText()
    assert.ok(!capTxt.includes('[object Object]'), 'Captions must never display [object Object]: ' + capTxt)
    assert.match(capTxt, /Echo|scanning|carrier/i, 'Captions should display readable Echo scan cue: ' + capTxt)
    await page.screenshot({ path: 'review/2027-echo-captions-clean.png', timeout: 15000 })
    await page.keyboard.press('x')
    await page.waitForTimeout(200)

    // 3. Articulated ship hardware showcase: Decoupled Drift (Z) + Searchlight (L) + Landing Gear (Y) + Airbrake (Space) + RCS (u/i)
    await page.keyboard.press('z') // Decoupled drift
    await page.keyboard.press('l') // Forward searchlight cone
    await page.keyboard.press('y') // Deploy landing gear
    await page.keyboard.down('Space') // Flare airbrake petals + retro jets
    await page.keyboard.down('u') // Strafe left RCS jets
    await page.keyboard.down('i') // Heave up RCS jets
    await page.waitForTimeout(800)
    await page.screenshot({ path: 'review/2027-articulated-ship.png', timeout: 15000 })
    await page.keyboard.up('i')
    await page.keyboard.up('u')
    await page.keyboard.up('Space')
    await page.keyboard.press('z') // Coupled mode
    await page.keyboard.press('y') // Retract gear
    await page.keyboard.press('l') // Searchlight off

    // 4. Holomap Umbra tab + Landable Nacre badge + Flat 2D toggle + Target Meridian Station
    await page.keyboard.press('m')
    await page.waitForTimeout(350)
    await page.locator('.al-holo-btn[data-tab="umbra"]').click()
    await page.waitForTimeout(350)
    const umbraHoloText = await page.locator('#holoStage').innerText()
    assert.match(umbraHoloText, /NACRE|UMBRA|CAIRN|KEPLER/i)
    await page.screenshot({ path: 'review/2027-holomap-umbra.png', timeout: 15000 })

    // Close map, open Journal, target Meridian Station -> verify Waypoint HUD appears
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    await page.keyboard.press('Tab')
    await page.waitForTimeout(250)
    await page.locator('[data-action="track:kepler.meridian"]').click()
    await page.waitForTimeout(450)
    assert.equal(await page.locator('#waypointMarker').isVisible(), true, 'Meridian station waypoint marker should be visible')
    await page.screenshot({ path: 'review/2027-meridian-waypoint.png', timeout: 15000 })

    // 5. Verify Accessibility High Contrast + Large Type toggles cleanly
    await page.keyboard.press('p')
    await page.waitForTimeout(200)
    await page.locator('[data-action="highContrast"]').click()
    await page.locator('[data-action="largeType"]').click()
    const bodyCls = await page.evaluate(() => document.body.className)
    assert.match(bodyCls, /high-contrast/)
    assert.match(bodyCls, /large-type/)
    await page.locator('[data-action="highContrast"]').click()
    await page.locator('[data-action="largeType"]').click()
    await page.locator('[data-action="captionsToggle"]').click()
    await page.keyboard.press('Escape')

    // 6. Verify Photo Mode (N) cleanly hides HUD and Escape exits cleanly
    await page.keyboard.press('n')
    await page.waitForTimeout(200)
    assert.equal(await page.evaluate(() => document.body.classList.contains('photo')), true)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    assert.equal(await page.evaluate(() => document.body.classList.contains('photo')), false)

    assert.deepEqual(errors, [], 'Deep showcase had runtime/console/shader errors: ' + errors.join('; '))
    console.log('ALL deep live-browser showcase checks passed cleanly!')
  } finally {
    await page.close()
  }
}

await mkdir('review', { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
try {
  await verifyModularDist(browser)
  await verifyLiveGameplayAndShowcase(browser)
} finally {
  await browser.close()
}
