import * as THREE from 'three'

function makeFallbackTex(r, g, b) {
  const data = new Uint8Array([r, g, b, 255])
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

let _cachedPack = null
let _fallbackPack = null

function getFallbacks() {
  if (!_fallbackPack) {
    _fallbackPack = {
      stationHullAlbedo: makeFallbackTex(180, 184, 188),
      stationHullNrm: makeFallbackTex(128, 128, 200),
      asteroidRockAlbedo: makeFallbackTex(120, 118, 116),
      asteroidRockNrm: makeFallbackTex(128, 128, 190),
      nacreRegolithAlbedo: makeFallbackTex(130, 126, 124),
      nacreRegolithNrm: makeFallbackTex(128, 128, 195),
      shipSkinAlbedo: makeFallbackTex(195, 196, 198),
      shipSkinNrm: makeFallbackTex(128, 128, 210),
      landingPadAlbedo: makeFallbackTex(110, 114, 118),
      landingPadNrm: makeFallbackTex(128, 128, 200),
      jwstNebula: makeFallbackTex(8, 12, 22)
    }
  }
  return _fallbackPack
}

/**
 * Loads all Nano Banana PBR studio texture sets once with hardware mipmaps + anisotropic filtering.
 * Pure JS (zero static .webp imports) so modules calling getPBRTexturesSync() stay 100% Node.js test-safe.
 */
export async function loadPBRTextures(renderer = null, urls = null, handheld = false) {
  if (_cachedPack) return _cachedPack

  const isBrowser = typeof document !== 'undefined' && typeof Image !== 'undefined'
  if (!isBrowser || !urls) {
    return getFallbacks()
  }

  const anisoCap = handheld ? 2 : 8
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(anisoCap, Math.max(1, renderer.capabilities.getMaxAnisotropy()))
    : (handheld ? 2 : 4)
  const loader = new THREE.TextureLoader()

  const specs = [
    ['stationHullAlbedo', urls.stationHullAlbedo, true, true],
    ['stationHullNrm', urls.stationHullNrm, false, true],
    ['asteroidRockAlbedo', urls.asteroidRockAlbedo, true, true],
    ['asteroidRockNrm', urls.asteroidRockNrm, false, true],
    ['nacreRegolithAlbedo', urls.nacreRegolithAlbedo, true, true],
    ['nacreRegolithNrm', urls.nacreRegolithNrm, false, true],
    ['shipSkinAlbedo', urls.shipSkinAlbedo, true, true],
    ['shipSkinNrm', urls.shipSkinNrm, false, true],
    ['landingPadAlbedo', urls.landingPadAlbedo, true, false],
    ['landingPadNrm', urls.landingPadNrm, false, false],
    ['jwstNebula', urls.jwstNebula, true, true]
  ]

  const pack = {}
  await Promise.all(specs.map(async ([key, url, isColor, repeat]) => {
    if (!url) {
      pack[key] = getFallbacks()[key]
      return
    }
    const tex = await loader.loadAsync(url)
    tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
    tex.wrapT = (repeat && key !== 'jwstNebula') ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.anisotropy = key === 'jwstNebula' ? Math.min(4, maxAniso) : maxAniso
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
    tex.generateMipmaps = true
    tex.needsUpdate = true
    pack[key] = tex
  }))

  _cachedPack = pack
  return _cachedPack
}

/**
 * Synchronous accessor returning the preloaded Nano Banana PBR texture pack (or Node-safe 1x1 neutral fallbacks).
 */
export function getPBRTexturesSync() {
  return _cachedPack || getFallbacks()
}
