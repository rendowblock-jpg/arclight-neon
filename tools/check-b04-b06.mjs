import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'

const artifact = process.argv[2] || 'Arclight.html'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, offline: true })

const errors = []
page.on('pageerror', e => errors.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })

await mkdir('review', { recursive: true })

try {
  await page.goto(pathToFileURL(resolve(artifact)).href)
  await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 25000 })
  await page.waitForTimeout(500)

  // 1. Focus-loss / blur releases latched boost cleanly (B04)
  await page.keyboard.down('Shift')
  await page.waitForTimeout(700)
  const boostSpeed = +await page.locator('#speed').innerText()
  assert.ok(boostSpeed > 400, `expected boost acceleration, got ${boostSpeed}`)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.waitForTimeout(900)
  await page.keyboard.up('Shift')
  const afterBlurStatus = (await page.locator('#status').innerText()).toLowerCase()
  assert.notEqual(afterBlurStatus, 'boost active', 'blur must release latched boost')

  // 2. Map open -> close -> Space brake works without button-focus interception (B04)
  await page.keyboard.press('m')
  await page.waitForTimeout(200)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  await page.keyboard.down('Space')
  await page.waitForTimeout(1400)
  await page.keyboard.up('Space')
  const brakedSpeed = +await page.locator('#speed').innerText()
  assert.ok(brakedSpeed < 5, `expected Space brake to stop ship after map close, got ${brakedSpeed}`)

  // 3. Toggle Z -> Decoupled inertial drift + yaw + RCS shows Prograde HUD vector (B06)
  await page.keyboard.press('r')
  await page.waitForTimeout(200)
  await page.keyboard.down('w')
  await page.waitForTimeout(900)
  await page.keyboard.up('w')
  await page.keyboard.press('z')
  await page.waitForTimeout(150)
  assert.equal((await page.locator('#status').innerText()).toLowerCase(), 'inertial drift')
  await page.keyboard.down('d')
  await page.waitForTimeout(350)
  await page.keyboard.up('d')
  await page.waitForTimeout(150)
  const progradeVisible = await page.locator('#prograde').isVisible()
  assert.equal(progradeVisible, true, 'prograde velocity vector should appear when drifting off nose')
  await page.screenshot({ path: 'review/drift-prograde.png', timeout: 15000 })

  // 4. F3 Dev Telemetry overlay + N Photo mode
  await page.keyboard.press('F3')
  await page.waitForTimeout(250)
  const telemText = await page.locator('#telemetry').innerText()
  const buffer = await page.locator('#space').evaluate(c => [c.width, c.height])
  assert.match(telemText, /FPS .*\| p95 .*\| p99 /)
  assert.ok(telemText.includes(buffer.join('x')), 'Telemetry must report the real compatibility buffer size')
  assert.ok(buffer[0] >= Math.floor(1366 * .72) && buffer[0] <= 1366)
  assert.ok(buffer[1] >= Math.floor(768 * .72) && buffer[1] <= 768)
  await page.keyboard.press('F3')
  await page.keyboard.press('n')
  await page.waitForTimeout(150)
  assert.equal(await page.evaluate(() => document.body.classList.contains('photo')), true)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  assert.equal(await page.evaluate(() => document.body.classList.contains('photo')), false)

  assert.deepEqual(errors, [], 'expected zero page/console errors')
  console.log('B04/B06 browser verification passed! Telemetry sample:', telemText)
} finally {
  await browser.close()
}
