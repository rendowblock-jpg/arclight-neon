import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const [run, ...cases]=process.argv.slice(2)
const valid=s=>/^[a-z0-9_-]+$/i.test(s)
if(!run || !valid(run) || !cases.length || !cases.every(valid)) throw Error('Use a run name and cases, e.g. baseline bar rim')
const home=process.env.ARCLIGHT_URL || pathToFileURL(resolve('Arclight.html')).href
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',headless:true})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function runCase(name){
const dir=resolve('review/flight-lab/'+run+'-'+name);fs.mkdirSync(dir,{recursive:true})
const mobile=/phone|wide|menu|pad|bar|full|rim|cairn|cross/.test(name), [width,height]=/bar|rim|cross/.test(name)?[760,277]:/full|cairn/.test(name)?[800,357]:name==='wide'?[844,390]:mobile?[390,844]:[1366,768]
const dpr=/bar|full|rim|cairn|cross/.test(name)?2:1; const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:dpr,serviceWorkers:'block'})
page.setDefaultTimeout(7000)
const c=await page.context().newCDPSession(page)
const log={name,width,height,events:[],errors:[],trace:[]}
page.on('pageerror',e=>log.errors.push(e.message.slice(0,200)))
page.on('response',r=>{if(r.status()>=400)log.errors.push(r.url())})
await page.addInitScript(()=>{
 const orig=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(...args){
  if(args[0]===this.context.destination && !window.tapBus){
    window.tapBus=this.context.createMediaStreamDestination()
    orig.call(this,tapBus)
  }
  return orig.apply(this,args)
 }
})
const start=Date.now()
await page.goto(home+'?qa=1&nosw=1',{timeout:240000,waitUntil:'domcontentloaded'})
await page.waitForFunction(()=>document.body.dataset.ready==='true',null,{timeout:220000})
log.boot=Date.now()-start
log.js=await page.evaluate(()=>document.querySelector('script[src]')?.src.split('/').pop() ?? 'offline')
console.log(name,log.boot,log.js)
await sleep(600);if(mobile){await page.touchscreen.tap(width*.35,height*.48);await sleep(500)}
if(name==='planet')await page.evaluate(()=>__ARCLIGHT_QA__.teleport(0,[0,0,0],[-19372,-20911,-11686]))
if(/pad|rim/.test(name))await page.evaluate(()=>{const q=__ARCLIGHT_QA__;q.teleport(2,[0,0,0],[0,0,-1000]);const p=q.mission.trackEntityById('rim-pad',q.clock.simTime).pos,u=p.clone().sub({x:-4200,y:1450,z:-9600}).normalize(),v=u.clone().cross({x:1,y:0,z:0}).normalize();q.teleport(2,p.clone().addScaledVector(u,40).addScaledVector(v,24).toArray(),p.clone().addScaledVector(v,-34).toArray());})
if(/bar|full/.test(name))await page.evaluate(()=>__ARCLIGHT_QA__.teleport(2,[0,0,0],[340,-245,-1000]))
if(mobile)await sleep(100)
else await page.mouse.click(width*.44,height*.45)
await page.waitForFunction(()=>!!window.tapBus)
const frames=[]
c.on('Page.screencastFrame',({data,metadata,sessionId})=>{
 c.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
 frames.push({data,t:metadata.timestamp})
})
await c.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:width*dpr,maxHeight:height*dpr,everyNthFrame:2})
const t0=await page.evaluate(()=>{
 const a=window.soundChunks=[]
 const r=window.rec=new MediaRecorder(tapBus.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000})
 r.ondataavailable=e=>a.push(e.data)
 r.start(1000)
 const z=performance.now(),q=window.__ARCLIGHT_QA__,f=q.flight
 window.series=[]
 window.timer=setInterval(()=>{const p=f.pos; series.push([Math.round(performance.now()-z),f.sector,f.craft.id,Math.round(f.vel.length()),Math.round(Math.hypot(p.x+19372,p.y+20911,p.z+11686)-26000),...p.toArray().map(Math.round),document.querySelector('#space').width,document.querySelector('dialog').open])},250)
 return (performance.timeOrigin+z)/1000
})
const mark=s=>log.events.push([+(Date.now()/1000-t0).toFixed(2),s])
const key=async s=>{mark(s);await page.keyboard.press(s)}
const hold=async(s,ms)=>{mark(s+' hold');await page.keyboard.down(s);await sleep(ms);await page.keyboard.up(s)}
const tap=async sel=>{mark(sel);await page.locator(sel).first().tap()}
const point=async sel=>{const b=await page.locator(sel).first().boundingBox();if(!b)throw Error(sel);return {x:b.x+b.width/2,y:b.y+b.height/2}}
const touch=async(type,pts)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map((p,i)=>({...p,id:i+1}))})
const push=async(s,ms)=>{mark(s);await touch('Start',[await point('[data-hold="'+s+'"]')]);await sleep(ms);await touch('End',[])}
try{
await sleep(850)
if(name==='desktop'){
 await hold('w',1800);await hold('Shift',1800);await hold('Space',1850);await key('c');await sleep(1550);await key('c');await sleep(1600);await key('x');await sleep(2300);await key('x');await key('c');await sleep(1200)
}else if(name==='planet'){
 await hold('w',2150);await sleep(9250);await hold('ArrowUp',1000);await hold('Space',1300);await sleep(1000)
}else if(/pad|rim/.test(name)){
 await sleep(450);await tap('#actions [data-action="echo"]');await sleep(1600);
 log.layout=await page.evaluate(()=>[...document.querySelectorAll('#contextAction,#touch button,#bearing,#echo,#scanner,#actions,#instruments,#gcoinHud')].map(e=>[e.id||e.textContent.trim(),...[e.getBoundingClientRect()].flatMap(r=>[r.x,r.y,r.width,r.height].map(Math.round))]))
 if(await page.locator('#contextAction').isVisible())await tap('#contextAction')
 await sleep(21800);await tap('#actions [data-action="echo"]');await sleep(3500)
}else if(name==='gate'||name==='cross'){
 if(mobile)await tap('#actions [data-action="pilot"]')
 else await key('f')
 await page.waitForFunction(()=>__ARCLIGHT_QA__.flight.jumps>0 && !__ARCLIGHT_QA__.flight.jump,null,{timeout:60000})
 await sleep(750)
 if(mobile) {
   const s=await point('#steerPad'),d=await point('#drivePad')
   await touch('Start',[s,d]);await touch('Move',[{x:s.x+18,y:s.y-4},{x:d.x,y:d.y-31}])
   await sleep(1100);await touch('End',[])
 } else await hold('w',1000)
 await sleep(600)
}else if(name==='fleet'){
 await key('F2');await sleep(850)
 for(const id of ['03','04','09','12']){
 mark('inspect '+id);await page.locator('[data-craft="'+id+'"]').click();await sleep(1320)}
 await page.locator('#craftFly').click();await sleep(1000);await hold('w',1550);await hold('a',800);await hold('Space',1800)
}else if(/phone|wide|bar|full/.test(name)){
 const thr=await point('[data-hold="KeyW"]'),stick=await point('#steerPad')
 mark('two fingers: steer and thrust')
 await touch('Start',[stick]);await touch('Start',[stick,thr]);await sleep(440);await touch('Move',[{x:stick.x+32,y:stick.y-12},thr]);await sleep(940);await touch('End',[]);await sleep(800)
 await push('ShiftLeft',1320);await push('Space',1800)
 await tap('#actions [data-action="echo"]');await sleep(1350);await tap('#actions [data-action="echo"]');await sleep(500)
 await tap('#actions [data-action="map"]');await sleep(1850)
 await tap('dialog [data-action="return"]');await sleep(550)
 await tap('#actions [data-action="pilot"]');await sleep(2200)
}else if(name==='menu'){
 await tap('nav [data-action="pause"]');await sleep(1100);await tap('dialog [data-action="fleet"]');await sleep(1300)
 await tap('[data-craft="09"]');await sleep(1120);await tap('#craftFly');await sleep(1250)
 await tap('#actions [data-action="view"]');await sleep(950);await tap('#actions [data-action="view"]');await sleep(1700)
}
}catch(e){log.errors.push(e.message.slice(0,400));console.log(log.errors);await sleep(800)}
log.trace=await page.evaluate(()=>{clearInterval(timer);return series})
log.length=Date.now()/1000-t0
await c.send('Page.stopScreencast')
const wav=await page.evaluate(()=>new Promise(res=>{rec.onstop=()=>{const a=new FileReader();a.onload=()=>res(a.result.split(',')[1]);a.readAsDataURL(new Blob(soundChunks))};rec.stop()}))
await page.close()
fs.writeFileSync(dir+'/game.webm',Buffer.from(wav,'base64'))
let list='ffconcat version 1.0\n',last=-1,index=0
for(let i=0;i<frames.length;i++){
 const e=frames[i],t=Math.max(0,Math.round((e.t-t0)*30))
 if(t<=last)continue
 if(last>=0)list+='duration '+((t-last)/30).toFixed(6)+'\n'
 const file=(index++)+'.jpg'
 fs.writeFileSync(dir+'/'+file,Buffer.from(e.data,'base64'));list+='file '+file+'\noption framerate 30\n'
 last=last===-1?0:t
}
log.frames=index;log.offset=frames[0]?.t-t0
fs.writeFileSync(dir+'/frames.txt',list)
fs.writeFileSync(dir+'/trace.json',JSON.stringify(log))
if(log.errors.length || !index)process.exitCode=1
console.log(name,log.length,index,log.offset,log.errors,log.trace.at(-1))
}
try{for(const n of cases)await runCase(n)}finally{await browser.close()}
