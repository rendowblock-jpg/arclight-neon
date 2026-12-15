/* Bake the large-scale dust into an equirectangular map once. Stars are rendered in 3D. */
import sharp from 'sharp'
import { existsSync } from 'node:fs'
const W=4096,H=W/2, map=Buffer.alloc(W*H*3)
let seed=59673
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const field=Float32Array.from({length:65536},()=>random()*2-1)
const clamp=t=>Math.min(1,Math.max(0,t))
const hermite=t=>t*t*(3-2*t)
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=hermite(x-i),v=hermite(y-j)
  const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
  return (1-v)*((1-u)*field[c+a]+u*field[c+b])+v*((1-u)*field[d+a]+u*field[d+b])
}
function fractal(x,y,num,decay){
  let sum=0,g=1
  for(let i=0;i<num;i++){
    sum+=g*noise(x,y)
    const X=x*1.62+y*1.21
    y=y*1.62-x*1.21+72.3;x=X+35.1
    g*=decay
  }
  return sum
}
function nebula(x,y,i){
  const s=fractal(x*3+45,y*3+3,5,.55)
  const warp=fractal(x*4+22,y*4+46,6,.56)
  const u=x*7.2+s*.72,v=y*9.2+warp*.88
  const f=fractal(u,v,9,.61)
  const g=fractal(u*1.8+32,v*1.84+22,8,.65)
  const b=fractal(x*51+g*.36,y*48+f*.42,6,.72)
  const z=(y-.14-.44*Math.sin(x*1.6-.18)+.075*s)
  const fade=hermite(clamp((1.55-Math.abs(y))*2.6))
  const density=Math.exp(-z*z*12)*fade
  const drift=Math.exp(-Math.abs(z-.06*warp-.032*g)*7)*fade
  const dust=clamp(.42+.38*f+.17*g+.045*b)
  const dark=Math.pow(clamp(.6+g*.26+.12*f+.055*b),2)
  const plasma=(.46+.22*f+.11*b+.1*g)*(.35+.65*dark)
  const cloud=Math.max(0,(density*28+drift*95)*plasma+14*dust*fade)
  const core=drift*dust*dust*dark*44
  const hot=clamp(.12+Math.sin(x*3-1.9)*.75+.38*s+.13*g)
  const grain=(random()-.5)*3
  map[i]=clamp((3.2+cloud*(.42+hot*.8)+core+grain)/255)*255
  map[i+1]=clamp((6.3+cloud*(.76+hot*.14)+core+grain)/255)*255
  map[i+2]=clamp((12.8+cloud*(1.1-hot*.45)+core*.9+grain)/255)*255
}
const tmp=new Uint8Array(3)
for(let j=0;j<H;j++){
  for(let i=0;i<W;i++){
    let x=(i-W/2)*Math.PI*2/W,y=(H/2-j)*Math.PI/H,k=3*(i+j*W)
    nebula(x,y,k)
    if(i<256){
      tmp.set(map.subarray(k,k+3))
      nebula(x+2*Math.PI,y,k)
      let f=hermite(i/256)
      for(let c=0;c<3;c++)map[k+c]=map[k+c]*(1-f)+tmp[c]*f
    }
  }
}
await sharp(map,{raw:{width:W,height:H,channels:3}}).webp({quality:94}).toFile('assets/dust.webp')
if(existsSync('assets/8k_earth_nightmap.jpg')){
  await sharp('assets/8k_earth_nightmap.jpg').greyscale().webp({quality:96}).toFile('assets/lights.webp')
}
if(existsSync('assets/8k_earth_clouds.jpg')){
  await sharp('assets/8k_earth_clouds.jpg').resize(4096).greyscale().webp({quality:95}).toFile('assets/clouds.webp')
}
