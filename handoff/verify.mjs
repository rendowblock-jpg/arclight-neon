import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const file=name=>{
  const path=resolve(root,name)
  assert(path.startsWith(resolve(root)+sep),'Invalid path')
  return readFile(path)
}
const json=async f=>JSON.parse((await file(f)).toString().replace(/^\uFEFF/,''))
const hash=async f=>createHash('sha256').update(await file(f)).digest('hex')
const ref='reference/Arclight.html'
assert.equal(await hash(ref),'16a75c32565bf3b3e5fc23c0b5c0a61e582dbfc9ffe36829e125f5009ed0fee3')
console.log('Classic reference matches the original SHA-256.')
if(process.argv.includes('--reference-only'))process.exit(0)
const hashes=await json('handoff/manifest.json')
for(const [path,digest] of Object.entries(hashes))assert.equal(await hash(path),digest,'Changed snapshot file '+path)
console.log(Object.keys(hashes).length+' supplied files match the snapshot.')
const plan=await json('handoff/backlog.json')
const ids=new Set(),finish=new Map(),sum=[0,0]
for(const t of plan.tasks){
  assert(!ids.has(t.id)&&plan.phases.some(p=>p.id===t.phase))
  for(const r of t.requires)assert(ids.has(r),'Not a topologically ordered task graph: '+r)
  assert(t.output&&t.accept&&t.owner&&t.title&&t.days[1]>=t.days[0]&&t.days[0]>0)
  ids.add(t.id)
  finish.set(t.id,t.days.map((d,i)=>Math.max(0,...t.requires.map(r=>finish.get(r)[i]))+d))
  if(t.phase!=='H')t.days.forEach((d,i)=>sum[i]+=d)
}
assert.equal(ids.size,42)
assert.deepEqual(sum,[154,306])
assert.deepEqual(finish.get('G04'),[73,150])
console.log('42 tasks validated. Review decision effort '+sum.join('–')+' person-days. Dependency floor '+finish.get('G04').join('–')+'.')
const data=await json('handoff/expedition.json')
const nodes=new Set(data.sectors.map(s=>s.id)),sites=new Set(),stations=new Set(),edges=new Set(),keys=new Set()
for(const s of data.sectors){
  stations.add(s.station.id)
  for(const row of s.sites)sites.add(row.id)
  for(const g of s.gates){
    assert(nodes.has(g.to)&&s.id!==g.to&&g.positionM.every(Number.isFinite))
    edges.add(s.id+'-'+g.to)
    keys.add(g.id)
  }
}
assert.equal(keys.size,6)
assert.equal(edges.size,6)
assert.equal(stations.size,3)
assert.equal(sites.size,9)
const e=data.firstExpedition
assert(stations.has(e.dock)&&sites.has(e.reward)&&sites.has(e.source)&&stations.has(data.finale.dock))
data.finale.needs.forEach(k=>assert(sites.has(k)))
const r=data.sectors.flatMap(s=>s.sites).find(p=>p.id===e.source).positionM
const delta=(a,b)=>a.map((n,i)=>n-b[i])
const [u,v]=e.samplesM.map(x=>delta(r,x))
const angle=Math.acos(u.reduce((a,n,i)=>a+n*v[i],0)/Math.hypot(...u)/Math.hypot(...v))*180/Math.PI
assert(angle>=e.minimumAngleDeg&&angle<=e.maximumAngleDeg&&Math.hypot(...delta(...e.samplesM))>=e.minimumBaselineM)
console.log('Design fixture only: 6 directed links, 3 stations, 9 sites. Idealized bearing angle '+angle.toFixed(2)+' degrees. Visibility and terrain remain unvalidated.')
for(const tag of ['1366','1080']){
  const t=await json('evidence/circuit-'+tag+'.json')
  assert.equal(t.sha256,await hash(ref))
  assert(!t.httpAttempts&&!t.errors.length&&t.sectors.length===3)
}
console.log('Both baseline traces match Classic. These checks do not certify a production release.')
