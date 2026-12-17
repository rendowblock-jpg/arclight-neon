import assert from 'node:assert/strict'
export async function cinematic(page,snap){
  const wait=ms=>page.waitForTimeout(ms)
  const press=key=>page.keyboard.press(key)
  await snap('ready')
  await press('m');await wait(250);await snap('chart')
  await page.locator('#sheet [data-action="tour"]').click()
  await wait(900);await snap('start')
  await press('Escape')
  assert.equal(await page.locator('#tour').isVisible(),false)
  await press('j')
  await wait(5800);await snap('cinema')
  // The passage renders in WebGL. Only an actual jump hides the flight HUD.
  await page.waitForFunction(() => {
    const hud = document.getElementById('hud')
    return hud.inert && hud.style.opacity === '0' && document.getElementById('transit').style.opacity === '0'
  }, null, { timeout: 20000 })
  await snap('jump')
  for(const [index,name] of ['Vesper Drift','Umbra Expanse','Kepler Reach'].entries()){
    await page.waitForFunction(label=>document.getElementById('sector').textContent===label,name,{timeout:32000})
    await wait(1250)
    await snap('tour-'+index)
  }
  assert.equal(await page.locator('#tour').isVisible(),false)
  await press('p')
  // B04: Isolated J tour restores prior voyage state (0 earned transits) after showcase completion.
  assert.match(await page.locator('#sheet').innerText(),/0 transits/)
  await press('p')
  await press('c');await press('c')
  await wait(2700)
  await snap('bridge')
  console.log('Three transits and camera checks passed')
}
