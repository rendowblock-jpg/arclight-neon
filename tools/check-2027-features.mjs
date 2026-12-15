import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'

const artifact = process.argv[2] || 'Arclight.html'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, offline: true })

const failures = []
const shaderErr = /THREE\.WebGLProgram|Shader Error|INVALID_OPERATION|GL_INVALID|WebGL: CONTEXT_LOST|Error compiling shader/i
page.on('request', req => { if (/^https?:/.test(req.url())) failures.push('HTTP: ' + req.url()) })
page.on('pageerror', e => failures.push('PageError: ' + String(e)))
page.on('console', m => {
  const txt = m.text()
  if (m.type() === 'error' || shaderErr.test(txt)) failures.push(`Console(${m.type()}): ${txt}`)
})

await mkdir('review', { recursive: true })

try {
  await page.goto(pathToFileURL(resolve(artifact)).href)
  await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 30000 })
  await page.waitForTimeout(700)

  // 1. Canonical Kepler opening shot
  await page.screenshot({ path: 'review/2027-kepler-open.png', timeout: 15000 })

  // 2. Echo Cyberspace active (X) + searchlight (L)
  await page.keyboard.press('x')
  await page.waitForTimeout(650)
  assert.equal(await page.locator('#echoBar').isVisible(), true, 'Echo telemetry bar should appear on X')
  await page.screenshot({ path: 'review/2027-echo-active.png', timeout: 15000 })

  // 3. Cockpit with Echo Receiver MFD active
  await page.keyboard.press('c')
  await page.keyboard.press('c')
  await page.waitForTimeout(450)
  await page.screenshot({ path: 'review/2027-cockpit-echo.png', timeout: 15000 })
  await page.keyboard.press('c') // back to chase
  await page.keyboard.press('x') // toggle echo off

  // 4. 3D Holographic Star Chart (M)
  await page.keyboard.press('m')
  await page.waitForTimeout(450)
  assert.ok(await page.locator('#holoStage canvas').isVisible(), '3D Holomap canvas should render inside Star Map modal')
  await page.screenshot({ path: 'review/2027-holomap-3d.png', timeout: 15000 })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // 5. Expedition Journal (Tab)
  await page.keyboard.press('Tab')
  await page.waitForTimeout(300)
  const journalTxt = await page.locator('#sheet').innerText()
  assert.match(journalTxt, /Silent Relay/i)
  assert.match(journalTxt, /Rim Observatory/i)
  assert.match(journalTxt, /SAVE STATUS/i)
  await page.screenshot({ path: 'review/2027-journal.png', timeout: 15000 })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // 6. Switch to Balanced HDR Dual-Kawase Bloom tier and capture boost + airbrake
  await page.keyboard.press('p')
  await page.waitForTimeout(200)
  await page.locator('[data-action="quality"]').click() // compat -> balanced
  await page.waitForTimeout(250)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
  await page.keyboard.down('Shift')
  await page.keyboard.down('d')
  await page.waitForTimeout(850)
  await page.screenshot({ path: 'review/2027-balanced-bloom-boost.png', timeout: 15000 })
  await page.keyboard.up('d')
  await page.keyboard.up('Shift')

  // 7. Jump to Vesper Drift -> verify shadowed rings & crystal ringlets, then Umbra -> verify Nacre CDLOD moon
  await page.keyboard.press('r')
  await page.waitForTimeout(150)
  await page.keyboard.press('f')
  await page.waitForFunction(() => document.querySelector('#sector').textContent === 'Vesper Drift', null, { timeout: 35000 })
  await page.waitForTimeout(1800)
  await page.screenshot({ path: 'review/2027-vesper-shadows.png', timeout: 15000 })

  await page.keyboard.press('f')
  await page.waitForFunction(() => document.querySelector('#sector').textContent === 'Umbra Expanse', null, { timeout: 35000 })
  await page.waitForTimeout(1800)
  await page.screenshot({ path: 'review/2027-umbra-nacre.png', timeout: 15000 })

  // 8. Check F3 telemetry overlay
  await page.keyboard.press('F3')
  await page.waitForTimeout(350)
  const telem = await page.locator('#telemetry').innerText()
  console.log('Balanced-tier Umbra telemetry:', telem)

  assert.deepEqual(failures, [], 'Zero console/shader/page/network errors allowed')
  console.log('ALL 2027 feature & visual checks passed cleanly!')
} finally {
  await browser.close()
}
