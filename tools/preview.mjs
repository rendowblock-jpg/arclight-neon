import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// A04: Inspection never mutates or rebuilds the artifact under test.
const args = process.argv.slice(2)
let artifact = 'Arclight.html'
let allSheets = false
const positional = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--artifact' && args[i + 1]) {
    artifact = args[++i]
  } else if (args[i] === '--all-sheets') {
    allSheets = true
  } else {
    positional.push(args[i])
  }
}
const [mode = 'home', w = 1600, h = 900] = positional

async function digest(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex')
}

const beforeHash = await digest(artifact)
console.log(`Inspecting ${artifact} (${mode} ${w}x${h}${allSheets ? ' --all-sheets' : ''}) sha256=${beforeHash}`)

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

async function assertOverlaySheet(name, triggerSelector) {
  await page.locator(triggerSelector).tap()
  await page.waitForTimeout(260)
  const audit = await page.evaluate(() => {
    const iw = window.innerWidth, ih = window.innerHeight
    const dlg = document.getElementById('overlay')
    if (!dlg || !dlg.open) return { open: false }
    const dr = dlg.getBoundingClientRect()
    const sheet = document.getElementById('sheet')
    const closeBtn = dlg.querySelector('.sheetHead [data-action="return"]')
    const cr = closeBtn ? closeBtn.getBoundingClientRect() : null
    const hOverflow = dlg.scrollWidth > dlg.clientWidth + 2 || (sheet && sheet.scrollWidth > sheet.clientWidth + 2)
    const buttons = [...dlg.querySelectorAll('button')].filter(b => {
      const cs = getComputedStyle(b)
      const r = b.getBoundingClientRect()
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0
    })
    const rightClipped = buttons.filter(b => b.getBoundingClientRect().right > Math.min(dr.right, iw) + 2)
      .map(b => (b.textContent || b.getAttribute('aria-label') || '').trim())
    const tiny = buttons.filter(b => {
      const r = b.getBoundingClientRect()
      return r.width < 30 || r.height < 30
    }).map(b => (b.textContent || b.getAttribute('aria-label') || '').trim())
    return {
      open: true,
      dlgInBounds: dr.left >= -2 && dr.top >= -2 && dr.right <= iw + 2 && dr.bottom <= ih + 2,
      hOverflow,
      closeReachable: Boolean(cr && cr.top >= -1 && cr.bottom <= ih + 1 && cr.right <= iw + 1 && cr.width >= 40 && cr.height >= 40),
      rightClipped,
      tiny
    }
  })
  assert.ok(audit.open, `Sheet ${name} must open on touch`)
  assert.ok(audit.dlgInBounds, `Sheet ${name} dialog must stay inside viewport bounds`)
  assert.ok(!audit.hOverflow, `Sheet ${name} must have zero horizontal overflow`)
  assert.ok(audit.closeReachable, `Sheet ${name} close button must stay reachable and >= 40px`)
  assert.deepEqual(audit.rightClipped, [], `Sheet ${name} buttons must not clip horizontally`)
  assert.deepEqual(audit.tiny, [], `Sheet ${name} visible buttons must be touch-usable`)
  await snap(`touch-${name}-${w}x${h}`)
  await page.locator('#overlay .sheetHead [data-action="return"]').tap()
  await page.waitForTimeout(160)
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
    if (allSheets) {
      for (const [name, sel] of [
        ['pause', 'nav [data-action="pause"]'],
        ['fleet', 'nav [data-action="fleet"]'],
        ['vault', '#gcoinHud'],
        ['journal', 'nav [data-action="journal"]'],
        ['map', '#actions [data-action="map"]']
      ]) {
        await assertOverlaySheet(name, sel)
      }
      console.log(`All 5 touch sheets verified at ${w}x${h}`)
    }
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
