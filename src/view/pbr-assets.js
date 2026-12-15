// Browser-bundled Nano Banana PBR studio texture URLs (imported by scene.js / esbuild only,
// keeping src/view/pbr-textures.js 100% raw-Node ESM safe for headless unit tests).
import stationHullAlbedo from '../../assets/pbr/station-hull-albedo.webp'
import stationHullNrm from '../../assets/pbr/station-hull-nrm.webp'
import asteroidRockAlbedo from '../../assets/pbr/asteroid-rock-albedo.webp'
import asteroidRockNrm from '../../assets/pbr/asteroid-rock-nrm.webp'
import nacreRegolithAlbedo from '../../assets/pbr/nacre-regolith-albedo.webp'
import nacreRegolithNrm from '../../assets/pbr/nacre-regolith-nrm.webp'
import shipSkinAlbedo from '../../assets/pbr/ship-skin-albedo.webp'
import shipSkinNrm from '../../assets/pbr/ship-skin-nrm.webp'
import landingPadAlbedo from '../../assets/pbr/landing-pad-albedo.webp'
import landingPadNrm from '../../assets/pbr/landing-pad-nrm.webp'
import jwstNebula from '../../assets/pbr/jwst-nebula.webp'

export const PBR_URLS = Object.freeze({
  stationHullAlbedo,
  stationHullNrm,
  asteroidRockAlbedo,
  asteroidRockNrm,
  nacreRegolithAlbedo,
  nacreRegolithNrm,
  shipSkinAlbedo,
  shipSkinNrm,
  landingPadAlbedo,
  landingPadNrm,
  jwstNebula
})
