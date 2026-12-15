/* Historical probes for the supplied baseline. The observation is the result, not a passing spec.
   Keep this with the handoff. Land the inverse assertions against production modules in A02–B03. */
import {Scene} from 'three'
import {Flight,BOOST} from '../src/flight.js'
import {build} from 'esbuild'
// field imports sky for its RNG. Only the non-rendering exports are needed by this Node probe.
const packed=await build({entryPoints:['src/field.js'],bundle:true,write:false,platform:'node',format:'esm',loader:{'.webp':'empty','.jpg':'empty'}})
const {createField}=await import('data:text/javascript;base64,'+Buffer.from(packed.outputFiles[0].contents).toString('base64'))
function crossing(hz,render){
  const alerts=[]
  const f=new Flight(x=>alerts.push(x)), field=createField(new Scene())
  f.pos.set(980,-178,-1540)
  f.vel.set(0,0,-BOOST)
  f.boost=1
  const initial=f.pos.clone()
  for(let i=0;i<Math.round(.05*hz);i++){
    const steps=Math.ceil(90/hz)
    for(let j=0;j<steps;j++)f.tick(1/hz/steps,{boost:true})
    if(render)field(f,(i+1)/hz)
  }
  return {hz,render,alerts,initial:initial.toArray(),end:f.pos.toArray(),speed:f.speed}
}
function cruise(hz){
  const f=new Flight()
  for(let i=0;i<4*hz;i++){
    const count=Math.ceil(90/hz)
    for(let j=0;j<count;j++)f.tick(1/hz/count,{thrust:1,yaw:i<hz?.32:0})
  }
  return {hz,end:f.pos.toArray()}
}
const result={
  note:'The fixture crosses the authored 19 m rock, center [980,-178,-1580]. Physics should respond once with or without drawing.',
  crossing:[crossing(20,true),crossing(120,true),crossing(120,false)],
  cruise:[30,60,90,120,144].map(cruise)
}
console.log(JSON.stringify(result,null,2))
