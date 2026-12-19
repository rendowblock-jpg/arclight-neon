import * as T from 'three'
import { FLEET, LEGACY, designation } from '../world/fleet.js'
import { BOOST } from '../flight.js'

// This renderer is shared by every inspection and draws only on input or resize.
let studio
function inspectionStudio() {
  if (studio) return studio
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true})
  const room = new T.Scene()
  const pivot = new T.Group()
  const camera = new T.PerspectiveCamera(35,1,.5,150)
  room.add(pivot,new T.HemisphereLight(0xd8edff,0x50627c,1.9))
  for (const [x,y,z,c,k] of [[-9,11,-7,0xffe2b4,2.6],[6,5,7,0x93d4ff,2.3],[0,1,-10,0xb4e5ff,1.8]]) {
    const light = new T.DirectionalLight(c,k)
    light.position.set(x,y,z)
    room.add(light)
  }
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label','Drag or use arrow keys to rotate the 3D spacecraft')
  canvas.tabIndex=0
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  studio={renderer,room,camera,canvas,pivot}
  return studio
}

export function openHangar(el, scene, upgrades, select) {
  const {renderer,room,camera,canvas,pivot} = inspectionStudio()
  const active = scene.activeShip
  let craft=active.craft, preview, disposed=false, yaw=.68, pitch=.46, zoom=1
  const callsign = p => designation(p)+' / '+p.name
  el.innerHTML = `<div class="flightline">
    <div class="craft-list" role="group" aria-label="Choose airframe">${FLEET.map(p=>
      `<button type="button" data-craft="${p.id}" style="--paint:${p.tint}"><small>${p.id}</small>${p.name}</button>`).join('')}</div>
    <div class="craft-view"><div class="craft-orbit"></div><span class="craft-view-tag">DRAG TO ORBIT</span><div class="craft-zoom"><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Zoom in">+</button></div><button class="craft-flip" type="button">Front view</button></div>
    <div class="craft-summary">
      <div><small id="craftRole"></small><h2 id="craftName"></h2><p id="craftNote"></p></div>
      <div class="craft-values"></div>
    </div>
    <div class="craft-controls"><button id="craftTrim" type="button"></button><button class="primary" type="button" id="craftFly"></button></div>
  </div>`
  const find=s=>el.querySelector(s)
  const host=find('.craft-view')
  const fly=find('#craftFly'), trim=find('#craftTrim'), flip=find('.craft-flip')
  host.append(canvas)
  function draw(){
    if (disposed || !host.clientWidth || !host.clientHeight) return
    const w=host.clientWidth,h=host.clientHeight
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.position.z=(craft.length+2.2)*Math.max(1.25+Math.abs(Math.sin(pitch))**2*.52,1.87/camera.aspect)
    camera.position.y=-craft.length*.069*Math.abs(Math.sin(pitch*2))
    camera.zoom=zoom
    camera.updateProjectionMatrix()
    pivot.rotation.set(pitch,yaw,0,'XYZ')
    renderer.render(room,camera)
    flip.textContent = Math.cos(yaw)>0 ? 'Front view' : 'Rear view'
  }
  function rotate(dx,dy) {
    yaw+=dx
    pitch=Math.max(-1.56,Math.min(1.56,pitch+dy))
    draw()
  }
  function changeZoom(by) {
    zoom=Math.min(2.4,Math.max(.75,zoom+by))
    draw()
  }
  find('.craft-zoom button:first-child').onclick=()=>changeZoom(-.25)
  find('.craft-zoom button:last-child').onclick=()=>changeZoom(.25)
  canvas.onwheel=e=>{e.preventDefault();changeZoom(-Math.sign(e.deltaY)*.12)}
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))rotate(e.movementX*.012,e.movementY*.012)}
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')) return
    e.preventDefault()
    rotate(({ArrowRight:.18,ArrowLeft:-.18})[e.key]||0,({ArrowUp:.18,ArrowDown:-.18})[e.key]||0)
  }
  flip.onclick=()=>rotate(Math.PI,0)
  const observer=new ResizeObserver(draw)
  observer.observe(host)
  async function inspect(p) {
    craft=p
    zoom=1
    preview=null
    pivot.clear()
    draw()
    const id=designation(p)
    for (const btn of el.querySelectorAll('[data-craft]')) btn.setAttribute('aria-pressed',String(btn.dataset.craft===id))
    trim.hidden=id!=='07'
    trim.textContent=p===LEGACY?'View Valkyrie':'View legacy Mk IV'
    find('#craftName').textContent=callsign(p)
    find('#craftRole').textContent=p.mark+'  ·  '+p.role
    find('#craftNote').textContent=p.note
    const siphonBonus = p.reach ? ('+' + p.reach + ' m · ' + Math.round((p.siphonSpeed || 1) * 100) + '%') : (Math.round((p.siphonSpeed || 1) * 100) + '% std')
    find('.craft-values').innerHTML=[['Flight deck',p.cockpit?.deckLabel || 'Standard'],['Engine note',p.audio?.label || 'Balanced plasma'],
      ['Base boost',Math.round(BOOST*p.boost)+' m/s'],['Vault siphon',siphonBonus]]
      .map(([label,value])=>`<div><small>${label}</small><strong>${value}</strong></div>`).join('')
    fly.disabled=true
    fly.textContent='Preparing airframe…'
    const next=scene.prepareCraft(p)
    const ready=await next.ready
    if (disposed || p!==craft) return
    if (!ready) {
      fly.textContent='Airframe unavailable'
      find('#craftNote').textContent='Close the hangar to continue with your current ship.'
      return
    }
    next.setUpgrades(upgrades)
    // Share geometry and materials. The preview has independent transforms and no flight FX.
    const hull=next.model.clone(true)
    hull.position.z=(p.length/2-p.drive[1])
    pivot.add(hull)
    draw()
    preview=next
    fly.disabled=false
    fly.textContent=next===active?'Resume flight':'Fly '+p.name
  }
  for (const p of FLEET) find('[data-craft="'+p.id+'"]').onclick=()=>inspect(p)
  trim.onclick=()=>inspect(craft===LEGACY?FLEET[0]:LEGACY)
  fly.onclick=()=>{if(preview)select(preview)}
  inspect(craft)
  return ()=>{
    disposed=true
    observer.disconnect()
    canvas.onwheel=canvas.onpointermove=canvas.onpointerdown=canvas.onkeydown=null
    pivot.clear()
    canvas.remove()
  }
}
