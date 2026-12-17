// Run node tools/fleet/bake-ao.mjs from the repository root after exporting the fleet.
// The runtime loader uses the same GLTFLoader, with a separate texture decoder.
import { readFile, writeFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const samples = 64
const range = 1.05 // metres
const bias = .009
const grid = 160
const cell = .25

// Project each view orthographically. Rasterize at the actual vertex probes
// instead of texel centers so thin trim casts stable shadows. Retain the
// closest positive depth at each probe, even inside layered geometry.
function bake(geometry) {
  const { position, normal } = geometry.attributes
  const n = position.count, triangles = geometry.index.array
  const x = new Float64Array(2*n), y = new Float64Array(2*n), z = new Float64Array(2*n)
  const heads = new Int32Array(grid*grid), next = new Int32Array(n)
  const hit = new Float64Array(n), cosine = new Float64Array(n)
  const total = new Float64Array(n), occluded = new Float64Array(n)
  for (let pass = 0; pass < samples; pass++) {
    // Fibonacci hemisphere about X, mirrored to keep paired engines consistent.
    const k = pass >> 1, theta = k * Math.PI * (3 - Math.sqrt(5))
    const a = (pass % 2 ? 1 : -1) * (2*k + 1) / samples
    const b = Math.sqrt(1-a*a), s = Math.sin(theta), c = Math.cos(theta)
    heads.fill(-1)
    hit.fill(range)
    for (let i = 0; i < n; i++) {
      const nx = normal.getX(i), ny = normal.getY(i), nz = normal.getZ(i)
      cosine[i] = Math.max(0, a*nx + b*(c*ny+s*nz))
      for (let j = 0; j < 2; j++) {
        const px = position.getX(i) + j*bias*nx
        const py = position.getY(i) + j*bias*ny
        const pz = position.getZ(i) + j*bias*nz
        const h = i+j*n
        x[h] = grid/2 + (s*py-c*pz)/cell
        y[h] = grid/2 + (b*px-a*(c*py+s*pz))/cell
        z[h] = a*px+b*(c*py+s*pz)
        if (x[h]<0 || x[h]>=grid || y[h]<0 || y[h]>=grid) throw Error('Increase probe grid')
      }
      if (cosine[i] > 0) {
        const bucket = Math.floor(x[n+i]) + grid*Math.floor(y[n+i])
        next[i] = heads[bucket]
        heads[bucket] = i
      }
    }
    for (let j = 0; j < triangles.length; j += 3) {
      const A = triangles[j], B = triangles[j+1], C = triangles[j+2]
      const ux=x[B]-x[A], uy=y[B]-y[A], vx=x[C]-x[A], vy=y[C]-y[A]
      const det = ux*vy - uy*vx
      if (Math.abs(det)<1e-10) continue
      const x0=Math.floor(Math.min(x[A],x[B],x[C])), x1=Math.floor(Math.max(x[A],x[B],x[C]))
      const y0=Math.floor(Math.min(y[A],y[B],y[C])), y1=Math.floor(Math.max(y[A],y[B],y[C]))
      for (let row=y0; row<=y1; row++) for (let col=x0; col<=x1; col++) {
        for (let i=heads[row*grid+col]; i!==-1; i=next[i]) {
          const dx=x[n+i]-x[A], dy=y[n+i]-y[A]
          const u=(dx*vy-dy*vx)/det, v=(dy*ux-dx*uy)/det
          if (u<0 || v<0 || u+v>1) continue
          const d=z[A]+u*(z[B]-z[A])+v*(z[C]-z[A])-z[n+i]
          if (d>.003 && d<hit[i]) hit[i]=d
        }
      }
    }
    for (let i=0; i<n; i++) {
      total[i] += cosine[i]
      occluded[i] += cosine[i] * (1 - hit[i]/range) ** 2
    }
  }
  // Weld coincident probes across paint and hard-normal splits. Suppress
  // interpolation of a tiny contact shadow over an entire wing panel.
  const points = new Map(), shared = []
  for (let i=0; i<n; i++) {
    const key = [position.getX(i),position.getY(i),position.getZ(i)].map(v=>Math.round(v*1e4)).join('/')
    if (!points.has(key)) points.set(key, { sum:0, count:0, extent:0 })
    const p = shared[i] = points.get(key)
    p.sum += occluded[i]/total[i]
    p.count++
  }
  for (let j=0; j<triangles.length; j++) {
    const a=triangles[j], b=triangles[j%3===2 ? j-2 : j+1]
    const distance = Math.hypot(position.getX(a)-position.getX(b),
      position.getY(a)-position.getY(b),position.getZ(a)-position.getZ(b))
    for (const i of [a,b]) shared[i].extent = Math.max(shared[i].extent,distance)
  }
  const bytes = Buffer.alloc(Math.ceil(n/2))
  for (let i=0; i<n; i++) {
    const {sum,count,extent} = shared[i]
    const strength = Math.max(.3, 1 - Math.max(0,extent-.45)*.3)
    const shade = Math.round(15*Math.min(1,1.35*strength*sum/count))
    bytes[i>>1] |= shade << (4*(i&1))
  }
  return bytes.toString('base64')
}

// The following two functions are emitted verbatim with the table.
function signature(position, index) {
  let hash = 2166136261
  const data = new Uint32Array(position.buffer, position.byteOffset, position.length)
  for (let i=0; i<data.length; i++) hash = Math.imul(hash ^ data[i], 16777619)
  for (let i=0; i<index.length; i++) hash = Math.imul(hash ^ index[i], 16777619)
  return hash >>> 0
}

function applyFleetAO(craftId, geometry) {
  const entry = table[craftId]
  const { position, color } = geometry?.attributes || {}
  if (!entry || !geometry?.index || !position || !color ||
      position.count !== entry[0] || color.count !== entry[0] || color.itemSize !== 4 ||
      !color.normalized || !(color.array instanceof Uint16Array) ||
      !(position.array instanceof Float32Array) || position.itemSize !== 3 ||
      signature(position.array, geometry.index.array) !== entry[1]) return false
  if (applied.has(color)) return true
  const packed = atob(entry[2])
  if (packed.length !== Math.ceil(color.count/2)) return false
  for (let i=0; i<color.count; i++) {
    const nibble = (packed.charCodeAt(i>>1) >> (4*(i&1))) & 15
    const factor = 1 - nibble*(.44/15)
    for (let j=i*4; j<i*4+3; j++) color.array[j] = Math.round(color.array[j]*factor)
  }
  color.needsUpdate = true
  applied.add(color)
  return true
}

const table = {}, applied = new WeakSet()
for (const id of ['03','04','07','09','12']) {
  const data = await readFile('assets/models/fleet/'+id+'.glb')
  const gltf = await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  const geo = gltf.scene.getObjectByName('Shell').geometry
  const {position,color} = geo.attributes
  const packed = bake(geo)
  table[id] = [position.count,signature(position.array,geo.index.array),packed]
  const original = color.array.slice()
  if (!applyFleetAO(id,geo)) throw Error('Unsupported vertex format for '+id)
  let changed = 0, ratio = 0
  for (let i=0; i<original.length; i+=4) {
    if (original[i+3] !== color.array[i+3]) throw Error('Modified alpha')
    if (color.array[i] !== original[i]) changed++
    ratio += color.array[i]/Math.max(1,original[i])
  }
  console.log(id,position.count,'vertices,',changed,'shaded, mean red multiplier',ratio/position.count)
}
const output = '// Generated with node tools/fleet/bake-ao.mjs. Each byte stores two occlusion samples.\n'+
  'const table = '+JSON.stringify(table)+ '\nconst applied = new WeakSet()\n\n'+
  signature.toString()+'\n\nexport '+applyFleetAO.toString()+'\n'
const path = 'src/view/fleet-ao.js'
const generated = output.replaceAll('\r\n', '\n')
if (process.argv.includes('--verify')) {
  if ((await readFile(path,'utf8')).replaceAll('\r\n','\n') !== generated) throw Error('Rebake fleet AO')
} else {
  await writeFile(path,generated)
}
