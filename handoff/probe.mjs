/* Baseline probe. No app code changes and no golden output overwritten. */
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {cpus,platform,release} from 'node:os'
const file=process.argv[2]||'reference/Arclight.html'
const width=Number(process.argv[3])||1366,height=Number(process.argv[4])||768
const profileTransit=process.argv.includes('--transit')
const data=await readFile(file)
const channel=process.env.CHROME_CHANNEL||'chrome'
const browser=await chromium.launch({channel,headless:true})
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true})
  const errors=[],warn=[]
  let httpAttempts=0
  page.on('request',r=>{if(/^https?:/.test(r.url()))httpAttempts++})
  page.on('pageerror',e=>errors.push(String(e).slice(0,380)))
  page.on('console',m=>{if(['error','warning'].includes(m.type()))(m.type()==='error'?errors:warn).push(m.text().slice(0,300))})
  const start=performance.now()
  await page.goto(pathToFileURL(resolve(file)).href+(profileTransit?'?qa=1':''))
  await page.waitForFunction(()=>document.body.dataset.ready==='true',null,{timeout:30000})
  const readyMs=Math.round(performance.now()-start)
  await page.waitForTimeout(1000)
  const graphics=await page.evaluate(()=>{
    const gl=document.querySelector('#space').getContext('webgl2'), ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',maxTextureSize:gl.getParameter(gl.MAX_TEXTURE_SIZE)}
  })
  await page.evaluate(()=>{
    const canvas=document.querySelector('#space'),frames=[],changes=[]
    const qa=window.__ARCLIGHT_QA__, transits=[]
    window.probe={frames,changes,transits,tier:qa?.scene?.tier,active:true}
    let inside=false
    let previous=null,size=''
    function sample(t){
      if(previous!==null)frames.push(Math.round((t-previous)*1000)/1000)
      if(qa){
        const jumping=qa.flight.jump>0
        if(jumping && !inside)transits.push({start:frames.length})
        if(!jumping && inside)transits.at(-1).end=frames.length
        inside=jumping
      }
      previous=t
      const next=canvas.width+'x'+canvas.height
      if(next!==size){size=next;changes.push([frames.length,size])}
      if(window.probe.active)requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.keyboard.press('j')
  await page.waitForSelector('body.touring',{state:'attached',timeout:5000})
  const sectors=[]
  for(const name of ['Vesper Drift','Umbra Expanse','Kepler Reach']){
    await page.waitForFunction(n=>document.querySelector('#sector').textContent===n,name,{timeout:45000})
    sectors.push({name,frame:await page.evaluate(()=>window.probe.frames.length)})
  }
  await page.waitForFunction(()=>!document.body.classList.contains('touring'))
  const {frames,changes,tier,transits}=await page.evaluate(()=>{window.probe.active=false;return window.probe})
  const sorted=[...frames].sort((a,b)=>a-b)
  const q=p=>sorted[Math.ceil(sorted.length*p)-1]
  const elapsed=frames.reduce((x,n)=>x+n,0)
  const report={file,sha256:createHash('sha256').update(data).digest('hex'),bytes:data.length,channel,version:browser.version(),headless:true,
    cpu:cpus()[0].model.trim(),os:platform()+' '+release(),viewport:[width,height],dpr:1,graphics,readyMs,route:'J one complete cinematic circuit',sectors,
    intervals:frames.length,elapsedMs:Math.round(elapsed),fps:+(1000*frames.length/elapsed).toFixed(2),
    intervalsMs:{p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over34:frames.filter(x=>x>34).length,over50:frames.filter(x=>x>50).length},
    changes,httpAttempts,errors,warnings:warn,metric:'requestAnimationFrame intervals, not GPU or presentation timestamps'}
  if(profileTransit){
    report.tier=tier
    report.transits=transits.map(({start,end})=>{
      const samples=frames.slice(start,end).sort((a,b)=>a-b)
      return {start,end,frames:samples.length,p95Ms:samples[Math.ceil(samples.length*.95)-1],maxMs:samples.at(-1)}
    })
    if(transits.length!==3 || transits.some(t=>!t.end))process.exitCode=1
  }
  console.log(JSON.stringify(report,null,2))
  if(errors.length||httpAttempts||!frames.length)process.exitCode=1
}finally{await browser.close()}
