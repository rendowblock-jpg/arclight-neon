import { Vector3 } from 'three'

// Keep the adaptive governor meaningful on dense screens. At 760x277 we can
// afford the full 2x backing buffer under 850k pixels. Back off to the original
// 0.9x under sustained load. Never raise the ceiling on large tablets.
export function pixelBudget(w,h,dpr,cap,pixels,quality,compactTouch) {
  const base = Math.min(dpr,cap,Math.sqrt(pixels / (w*h)))
  if (!compactTouch) return base * quality
  const ceiling = Math.max(base,Math.min(dpr,2,Math.sqrt(850000 / (w*h))))
  const headroom = Math.max(0, Math.min(1, (quality - .72) / .28))
  return base * quality + (ceiling - base) * headroom
}

// A pair of low-orbit weather ships on the far side of the flight boundary.
// Their path is fixed to each world. They can cross the view below the player
// without creating an unreachable contact, a collision or another draw pass.
export function createOrbitalPair() {
  const up = new Vector3(0,1,0)
  const tangent = new Vector3()
  const normal = new Vector3()
  const result = []
  const pair = [0,1].map(i=>({id:'', role:i?'tender':'courier', pos:new Vector3(),
    vel:new Vector3(), scale:i?1.1:1.55}))
  let lastBody
  return (scheduled,body,t,eye) => {
    if (scheduled.length > 2 || !body || body.kind !== 'planet') return scheduled
    if (lastBody !== body) {
      tangent.crossVectors(body.direction,up).normalize()
      normal.crossVectors(tangent,body.direction).normalize()
      pair[0].id=body.id+'-survey'
      pair[1].id=body.id+'-survey-wing'
      lastBody=body
    }
    let count=0
    for (let i=0;i<scheduled.length;i++) result[count++]=scheduled[i]
    for (let i=0;i<2;i++) {
      const ship=pair[i]
      const radius=body.orbitalFloorRadiusM - 245 - 57*i
      const phase=(t - 7 - .88*i) * 134 / body.orbitalFloorRadiusM
      const c=Math.cos(phase),s=Math.sin(phase)
      ship.pos.copy(body.center).addScaledVector(body.direction,-radius*c)
        .addScaledVector(tangent,radius*s).addScaledVector(normal, i?94:34)
      if (ship.pos.distanceToSquared(eye) > 11000*11000) continue
      ship.vel.copy(tangent).multiplyScalar(c).addScaledVector(body.direction,s)
      result[count++]=ship
    }
    result.length=count
    return result
  }
}
