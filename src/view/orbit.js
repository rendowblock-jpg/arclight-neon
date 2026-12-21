import { Vector3 } from 'three'

// Scale from the actual phone ceiling. A quality step should change the
// linear dimension by 8%, even on dense devices. Keep tablet bounds.
export function pixelBudget(w,h,dpr,cap,pixels,quality,compactTouch) {
  const base = Math.min(dpr,cap,Math.sqrt(pixels / (w*h)))
  if (!compactTouch) return base * quality
  // Keep Retina crispness (~1.71x DPR on 390x844, <=1.8x cap) with hardware MSAA while
  // staying below the 1.15M thermal cliff; heavy planet/sky shader cuts supply the 3x GPU headroom.
  const ceiling = Math.max(base,Math.min(dpr,1.8,Math.sqrt(960000 / (w*h))))
  return ceiling * quality
}

// Sector-specific low-orbit patrol profiles so each world feels alive with
// distinct traffic corridors at zero extra draw calls.
export const ORBITAL_PATROL_PROFILES = Object.freeze({
  kepler: Object.freeze({
    idPrefix: 'kepler-weather',
    speedMps: 134,
    radiusOffsets: [245, 302],
    normalOffsets: [34, 94],
    phaseStagger: 0.88,
    scales: [1.55, 1.10],
    roles: ['courier', 'tender']
  }),
  vesper: Object.freeze({
    idPrefix: 'vesper-shepherd',
    speedMps: 168,
    radiusOffsets: [210, 340],
    normalOffsets: [-48, 126],
    phaseStagger: 1.24,
    scales: [1.70, 1.25],
    roles: ['tender', 'courier']
  }),
  umbra: Object.freeze({
    idPrefix: 'umbra-scout',
    speedMps: 152,
    radiusOffsets: [195, 285],
    normalOffsets: [52, -78],
    phaseStagger: 1.06,
    scales: [1.45, 1.05],
    roles: ['courier', 'courier']
  })
})

export function getOrbitalPatrolProfile(bodyId) {
  return ORBITAL_PATROL_PROFILES[bodyId] || ORBITAL_PATROL_PROFILES.kepler
}

// A pair of low-orbit patrol ships on the far side of the flight boundary.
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
  let profile = ORBITAL_PATROL_PROFILES.kepler
  return (scheduled,body,t,eye) => {
    if (scheduled.length > 2 || !body || body.kind !== 'planet') return scheduled
    if (lastBody !== body) {
      tangent.crossVectors(body.direction,up).normalize()
      normal.crossVectors(tangent,body.direction).normalize()
      profile = getOrbitalPatrolProfile(body.id)
      pair[0].id = profile.idPrefix + '-lead'
      pair[1].id = profile.idPrefix + '-wing'
      pair[0].role = profile.roles[0]
      pair[1].role = profile.roles[1]
      pair[0].scale = profile.scales[0]
      pair[1].scale = profile.scales[1]
      lastBody = body
    }
    let count=0
    for (let i=0;i<scheduled.length;i++) result[count++]=scheduled[i]
    for (let i=0;i<2;i++) {
      const ship=pair[i]
      const radius=body.orbitalFloorRadiusM - profile.radiusOffsets[i]
      const phase=(t - 7 - profile.phaseStagger*i) * profile.speedMps / body.orbitalFloorRadiusM
      const c=Math.cos(phase),s=Math.sin(phase)
      ship.pos.copy(body.center).addScaledVector(body.direction,-radius*c)
        .addScaledVector(tangent,radius*s).addScaledVector(normal, profile.normalOffsets[i])
      if (ship.pos.distanceToSquared(eye) > 11000*11000) continue
      ship.vel.copy(tangent).multiplyScalar(c).addScaledVector(body.direction,s)
      result[count++]=ship
    }
    result.length=count
    return result
  }
}
