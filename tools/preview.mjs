import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// A04: Inspection never mutates or rebuilds the artifact under test.
const args = process.argv.slice(2)
let artifact = 'Arclight.html'
const positional = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--artifact' && args[i + 1]) {
    artifact = args[++i]
  } else {
    positional.push(args[i])
  }
}
const [mode = 'home', w = 1600, h = 900] = positional

async function digest(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex')
}

const beforeHash = await digest(artifact)
console.log(`Inspecting ${artifact} (${mode} ${w}x${h}) sha256=${beforeHash}`)

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: +w, height: +h },
  deviceScaleFactor: 1,
  hasTouch: mode === 'touch',
  offline: true
})

const failures = []
const shaderErrorPattern = /THREE\.WebGLProgram|Shader Error|INVALID_OPERATION|GL_INVALID|WebGL: CONTEXT_LOST|Error compiling shader/i
page.on('request', req => {
  if (/^https?:/.test(req.url())) {
    failures.push('Unexpected network request: ' + req.url())
  }
})
page.on('pageerror', error => {
  failures.push('PageError: ' + String(error).slice(-2500))
})
page.on('console', m => {
  const txt = m.text().slice(-2500)
  if (m.type() === 'error' || shaderErrorPattern.test(txt)) {
    failures.push(`Console(${m.type()}): ${txt}`)
  } else if (!txt.includes('Automatic fallback')) {
    console.log(m.type(), txt)
  }
})

await mkdir('review', { recursive: true })
const snap = async name => {
  await page.screenshot({ path: 'review/' + name + '.png', timeout: 15000 })
  console.log('snap:', name)
}

try {
  await page.goto(pathToFileURL(resolve(artifact)).href)
  await page.waitForFunction(() => document.body.dataset.ready === 'true', null, { timeout: 25000 })
  await page.waitForTimeout(750)
  if (mode === 'cockpit') {
    await page.keyboard.press('c')
    await page.keyboard.press('c')
    await page.waitForTimeout(2700)
    await snap(mode)
    await page.keyboard.press('f')
    await page.waitForTimeout(2900)
    await snap('piloting')
    await page.keyboard.press('h')
    await page.waitForTimeout(230)
    await snap('help')
  } else if (mode === 'cinematic') {
    await (await import('./cinematic.mjs')).cinematic(page, snap)
  } else if (mode === 'touch') {
    await snap('touch')
    await page.locator('#actions [data-action="map"]').tap()
    await page.waitForTimeout(250)
    await snap('touch-map')
    const engage = page.getByRole('button', { name: 'Engage Autopilot' })
    const usable = await engage.evaluate(el => {
      const r = el.getBoundingClientRect(), chart = document.querySelector('#holoStage').getBoundingClientRect()
      return r.top >= chart.top && r.bottom <= chart.bottom && r.width > 70 && r.height >= 30
    })
    assert.ok(usable, 'The flight control must fit inside the chart on touch screens')
    await engage.tap()
    await page.waitForFunction(() => +document.querySelector('#speed').textContent > 100)
    await page.locator('#actions [data-action="view"]').tap()
    await page.locator('#actions [data-action="view"]').tap()
    await page.waitForTimeout(450)
    await snap('touch-pilot')
    await page.locator('nav [data-action="pause"]').tap()
    await page.locator('[data-action="reset"]').tap()
    await page.waitForFunction(() => document.querySelector('#speed').textContent === '0')
    console.log('Touch navigation and reset passed')
  } else if (mode === 'home') {
    await snap(mode)
  } else if (mode === 'tour') {
    await (await import('./tour.mjs')).tour(page, snap)
  } else {
    await snap(mode)
  }
  console.log('dataset:', await page.evaluate(() => ({ ...document.body.dataset })))
} finally {
  await browser.close()
}

const afterHash = await digest(artifact)
assert.equal(afterHash, beforeHash, 'Artifact SHA-256 mutated during QA run!')
console.log(`Artifact immutable sha256=${afterHash}`)

if (failures.length) {
  console.error('QA failures detected:\n' + failures.join('\n'))
  process.exitCode = 1
}
