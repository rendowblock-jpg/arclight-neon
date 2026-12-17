import {
  ClampToEdgeWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearMipmapNearestFilter,
  MirroredRepeatWrapping,
  NearestFilter,
  NearestMipmapLinearFilter,
  NearestMipmapNearestFilter,
  RepeatWrapping,
  Texture
} from "three"
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js'
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"

const WEBGL_FILTERS = {
  9728: NearestFilter,
  9729: LinearFilter,
  9984: NearestMipmapNearestFilter,
  9985: LinearMipmapNearestFilter,
  9986: NearestMipmapLinearFilter,
  9987: LinearMipmapLinearFilter
}

const WEBGL_WRAPPINGS = {
  33071: ClampToEdgeWrapping,
  33648: MirroredRepeatWrapping,
  10497: RepeatWrapping
}

/**
 * Decodes a base64 data: URI directly into an ArrayBuffer with zero fetch() calls.
 * Works offline, in file://, in sandboxed iframes, and behind strict CSP/proxy headers.
 */
export function decodeDataUrlToBuffer(dataUrl) {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) return null
  const commaIdx = dataUrl.indexOf(",")
  if (commaIdx < 0) return null
  const meta = dataUrl.slice(5, commaIdx)
  const payload = dataUrl.slice(commaIdx + 1)
  if (!meta.includes(";base64")) {
    const decoded = decodeURIComponent(payload)
    const bytes = new Uint8Array(decoded.length)
    for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i) & 0xff
    return bytes.buffer
  }
  const binary = typeof atob === "function"
    ? atob(payload)
    : Buffer.from(payload, "base64").toString("binary")
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)
  if (meta === 'application/gzip;base64') return gunzipSync(bytes).buffer
  return bytes.buffer
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer)
  let out = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
  }
  return btoa(out)
}

function decodeImageViaDataUri(buffer, mimeType) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = err => reject(err || new Error("Image decode failed"))
    img.src = "data:" + mimeType + ";base64," + arrayBufferToBase64(buffer)
  })
}

/**
 * Creates a GLTFLoader with an in-memory texture decoder plugin that NEVER calls
 * URL.createObjectURL(blob) or fetch(blob:...), eliminating blob:/CSP/iframe failures
 * when decoding embedded PNG/JPEG textures inside .glb models.
 */
function createSafeGLTFLoader() {
  const loader = new GLTFLoader()
  loader.register(parser => ({
    name: "ARCLIGHT_INMEMORY_TEXTURE_DECODER",
    loadTexture(textureIndex) {
      const json = parser.json
      const textureDef = json.textures && json.textures[textureIndex]
      if (!textureDef || textureDef.source === undefined) return null
      const imageDef = json.images && json.images[textureDef.source]
      if (!imageDef || imageDef.bufferView === undefined) return null
      return parser.getDependency("bufferView", imageDef.bufferView).then(async buffer => {
        const mimeType = imageDef.mimeType || "image/png"
        let sourceImage = null
        if (typeof createImageBitmap === "function" && typeof Blob === "function") {
          try {
            sourceImage = await createImageBitmap(new Blob([buffer], { type: mimeType }))
          } catch {
            sourceImage = null
          }
        }
        if (!sourceImage) {
          sourceImage = await decodeImageViaDataUri(buffer, mimeType)
        }
        const tex = new Texture(sourceImage)
        tex.flipY = false
        const sampler = (json.samplers && textureDef.sampler !== undefined)
          ? json.samplers[textureDef.sampler]
          : {}
        tex.magFilter = WEBGL_FILTERS[sampler.magFilter] || LinearFilter
        tex.minFilter = WEBGL_FILTERS[sampler.minFilter] || LinearMipmapLinearFilter
        tex.wrapS = WEBGL_WRAPPINGS[sampler.wrapS] || RepeatWrapping
        tex.wrapT = WEBGL_WRAPPINGS[sampler.wrapT] || RepeatWrapping
        tex.needsUpdate = true
        parser.associations.set(tex, { textures: textureIndex })
        return tex
      })
    }
  }))
  return loader
}

function recordModelState(label, loaded, err) {
  if (typeof window === "undefined") return
  const map = window.__ARCLIGHT_MODELS__ || (window.__ARCLIGHT_MODELS__ = {})
  map[label] = { loaded: Boolean(loaded), error: err ? String(err.message || err) : null }
}

/**
 * Loads and parses a .glb model reliably across inline data: URIs, hosted HTTPS previews,
 * cross-origin iframes, and offline bundles without ever creating blob: URLs.
 */
export function loadGlbSafe(url, label, onLoad, onError) {
  recordModelState(label, false, null)
  if (typeof url !== "string" || url.length === 0) return
  if (typeof window === "undefined") return

  const loader = createSafeGLTFLoader()

  const parseBuffer = buffer => {
    try {
      loader.parse(
        buffer,
        "",
        gltf => {
          try {
            if (onLoad) onLoad(gltf)
            recordModelState(label, true, null)
          } catch (err) {
            recordModelState(label, false, err)
            onError?.(err)
          }
        },
        err => {
          recordModelState(label, false, err)
          console.warn("[Arclight GLB] Parse failed for " + label + ":", err)
          if (onError) onError(err)
        }
      )
    } catch (err) {
      recordModelState(label, false, err)
      console.warn("[Arclight GLB] Parse exception for " + label + ":", err)
      if (onError) onError(err)
    }
  }

  if (url.startsWith("data:")) {
    // Yield one microtask so synchronous scene creation finishes cleanly before glTF parse
    Promise.resolve()
      .then(() => {
        const buffer = decodeDataUrlToBuffer(url)
        if (!buffer) throw new Error("Invalid data URI for " + label)
        parseBuffer(buffer)
      })
      .catch(err => {
        recordModelState(label, false, err)
        console.warn("[Arclight GLB] Data URI decode failed for " + label + ":", err)
        if (onError) onError(err)
      })
    return
  }

  const resolvedUrl = new URL(url, window.location.href).href
  fetch(resolvedUrl, { credentials: "include" })
    .then(res => {
      if (!res.ok) throw new Error("HTTP " + res.status)
      return res.arrayBuffer()
    })
    .catch(() =>
      fetch(resolvedUrl, { credentials: "same-origin" }).then(res => {
        if (!res.ok) throw new Error("HTTP " + res.status)
        return res.arrayBuffer()
      })
    )
    .then(parseBuffer)
    .catch(err => {
      recordModelState(label, false, err)
      console.warn("[Arclight GLB] Fetch failed for " + label + ":", err)
      if (onError) onError(err)
    })
}
