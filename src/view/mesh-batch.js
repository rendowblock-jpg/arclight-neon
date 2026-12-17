import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Matrix4,
  MeshStandardMaterial
} from 'three'

const _tmpColor = new Color()
const _tmpEmissive = new Color()
const _tmpVertColor = new Color()
const _identity = new Matrix4()

/**
 * Compute adaptive resolution late-frame threshold (ms) by graphics tier & GPU class.
 * Tightens to 18 ms on integrated GPUs in Balanced/Ultra so 60 Hz pacing protects frame
 * delivery before multi-pass PostFX stalls stack up, while preserving 22 ms on Compat.
 */
export function computeAdaptiveLateThresholdMs(tier, gpuClass = 'integrated') {
  if (tier === 'compat') return 22
  if (gpuClass === 'discrete') return 20
  return 18
}

/**
 * Creates a lossless multi-material MeshStandardMaterial driven by per-vertex
 * diffuse color (`color`), per-vertex PBR scalars (`aPbr`: roughness, metalness),
 * and per-vertex HDR emissive radiance (`aEmissive`: linear RGB * emissiveIntensity).
 * Preserves exact material response across merged untextured primitives in 1 draw call.
 */
export function createLosslessPbrBucketMaterial(envMapIntensity = 1.65) {
  const mat = new MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1.0,
    metalness: 1.0,
    envMapIntensity
  })
  mat.customProgramCacheKey = () => 'arclight-lossless-pbr-bucket-v1'
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        attribute vec2 aPbr;
        attribute vec3 aEmissive;
        varying vec2 vBucketPbr;
        varying vec3 vBucketEmissive;
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        vBucketPbr = aPbr;
        vBucketEmissive = aEmissive;
      `)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec2 vBucketPbr;
        varying vec3 vBucketEmissive;
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(vBucketPbr.x, 0.04, 1.0);
      `)
      .replace('#include <metalnessmap_fragment>', /* glsl */ `
        #include <metalnessmap_fragment>
        metalnessFactor = clamp(vBucketPbr.y, 0.0, 1.0);
      `)
      .replace('#include <emissivemap_fragment>', /* glsl */ `
        #include <emissivemap_fragment>
        totalEmissiveRadiance += vBucketEmissive;
      `)
  }
  return mat
}

function hasAnyTextureMap(mat) {
  return Boolean(
    mat.map ||
    mat.normalMap ||
    mat.bumpMap ||
    mat.roughnessMap ||
    mat.metalnessMap ||
    mat.emissiveMap ||
    mat.alphaMap ||
    mat.aoMap
  )
}

function isMergeableStandardMaterial(mat) {
  if (!mat || !mat.isMeshStandardMaterial) return false
  if (mat.transparent || (mat.opacity !== undefined && mat.opacity < 0.999)) return false
  if (mat.alphaTest > 0) return false
  if (hasAnyTextureMap(mat)) return false
  if (typeof mat.onBeforeCompile === 'function' && mat.onBeforeCompile !== MeshStandardMaterial.prototype.onBeforeCompile) {
    return false
  }
  return true
}

/**
 * Merges an array of `{ geometry, material, matrix }` entries into a single
 * non-indexed BufferGeometry carrying `position`, `normal`, `color`, `aPbr`, and `aEmissive`.
 * Handles negative-determinant mirrored transforms by flipping triangle winding cleanly.
 */
export function mergeStandardMeshEntries(entries) {
  const prepared = []
  let totalVerts = 0

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const raw = entry.geometry
    if (!raw || !raw.attributes?.position) continue
    const geo = raw.index ? raw.toNonIndexed() : raw.clone()
    if (!geo.attributes.normal) geo.computeVertexNormals()
    const mat4 = entry.matrix || _identity
    geo.applyMatrix4(mat4)

    // Preserve outward triangle winding if a GLB node carries a negative-scale mirror matrix.
    if (mat4.determinant() < 0) {
      const pos = geo.attributes.position
      const nrm = geo.attributes.normal
      const col = geo.attributes.color
      for (let v = 0; v + 2 < pos.count; v += 3) {
        const swap3 = attr => {
          const x = attr.getX(v + 1), y = attr.getY(v + 1), z = attr.getZ(v + 1)
          attr.setXYZ(v + 1, attr.getX(v + 2), attr.getY(v + 2), attr.getZ(v + 2))
          attr.setXYZ(v + 2, x, y, z)
        }
        swap3(pos)
        if (nrm) swap3(nrm)
        if (col) swap3(col)
      }
    }

    const vCount = geo.attributes.position.count
    totalVerts += vCount
    prepared.push({ geo, material: entry.material, vCount })
  }

  const outPos = new Float32Array(totalVerts * 3)
  const outNrm = new Float32Array(totalVerts * 3)
  const outCol = new Float32Array(totalVerts * 3)
  const outPbr = new Float32Array(totalVerts * 2)
  const outEmi = new Float32Array(totalVerts * 3)

  let offset = 0
  for (let i = 0; i < prepared.length; i++) {
    const { geo, material, vCount } = prepared[i]
    const pos = geo.attributes.position
    const nrm = geo.attributes.normal
    const srcCol = geo.attributes.color

    _tmpColor.copy(material.color || _tmpColor.setRGB(1, 1, 1))
    const roughness = Number.isFinite(material.roughness) ? material.roughness : 0.5
    const metalness = Number.isFinite(material.metalness) ? material.metalness : 0.0
    const eInt = Number.isFinite(material.emissiveIntensity) ? material.emissiveIntensity : 1.0
    if (material.emissive) {
      _tmpEmissive.copy(material.emissive).multiplyScalar(eInt)
    } else {
      _tmpEmissive.setRGB(0, 0, 0)
    }

    for (let v = 0; v < vCount; v++) {
      const i3 = (offset + v) * 3
      const i2 = (offset + v) * 2
      outPos[i3] = pos.getX(v)
      outPos[i3 + 1] = pos.getY(v)
      outPos[i3 + 2] = pos.getZ(v)

      outNrm[i3] = nrm.getX(v)
      outNrm[i3 + 1] = nrm.getY(v)
      outNrm[i3 + 2] = nrm.getZ(v)

      if (srcCol) {
        _tmpVertColor.fromBufferAttribute(srcCol, v)
        outCol[i3] = _tmpColor.r * _tmpVertColor.r
        outCol[i3 + 1] = _tmpColor.g * _tmpVertColor.g
        outCol[i3 + 2] = _tmpColor.b * _tmpVertColor.b
      } else {
        outCol[i3] = _tmpColor.r
        outCol[i3 + 1] = _tmpColor.g
        outCol[i3 + 2] = _tmpColor.b
      }

      outPbr[i2] = roughness
      outPbr[i2 + 1] = metalness

      outEmi[i3] = _tmpEmissive.r
      outEmi[i3 + 1] = _tmpEmissive.g
      outEmi[i3 + 2] = _tmpEmissive.b
    }

    offset += vCount
    geo.dispose()
  }

  const merged = new BufferGeometry()
  merged.setAttribute('position', new BufferAttribute(outPos, 3))
  merged.setAttribute('normal', new BufferAttribute(outNrm, 3))
  merged.setAttribute('color', new BufferAttribute(outCol, 3))
  merged.setAttribute('aPbr', new BufferAttribute(outPbr, 2))
  merged.setAttribute('aEmissive', new BufferAttribute(outEmi, 3))
  merged.computeBoundingSphere()
  return merged
}

/**
 * Collapses a loaded GLB prototype into minimal draw-call layers:
 * - All untextured opaque MeshStandardMaterial meshes collapse into 1 lossless PBR bucket
 *   (preserving exact per-primitive color, roughness, metalness, and HDR emissive).
 * - Textured, transparent, or explicitly excluded meshes stay intact in their own layer.
 */
export function collapseProtoByMaterialBucket(proto, opts = {}) {
  const keepSeparate = typeof opts.keepSeparate === 'function' ? opts.keepSeparate : null
  const envMapIntensity = Number.isFinite(opts.envMapIntensity) ? opts.envMapIntensity : 2.2
  proto.updateMatrixWorld(true)

  const mergeable = []
  const separate = []

  proto.traverse(obj => {
    if (!obj.isMesh || !obj.geometry || !obj.material) return
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material
    if (keepSeparate?.(obj, mat) || !isMergeableStandardMaterial(mat)) {
      separate.push({
        geometry: obj.geometry,
        material: mat,
        local: obj.matrixWorld.clone(),
        merged: false
      })
    } else {
      mergeable.push({
        geometry: obj.geometry,
        material: mat,
        matrix: obj.matrixWorld.clone()
      })
    }
  })

  const layers = []
  if (mergeable.length > 1) {
    const mergedGeo = mergeStandardMeshEntries(mergeable)
    const bucketMat = createLosslessPbrBucketMaterial(envMapIntensity)
    layers.push({
      geometry: mergedGeo,
      material: bucketMat,
      local: new Matrix4(),
      merged: true,
      sourceCount: mergeable.length
    })
  } else if (mergeable.length === 1) {
    layers.push({
      geometry: mergeable[0].geometry,
      material: mergeable[0].material,
      local: mergeable[0].matrix,
      merged: false
    })
  }

  for (let i = 0; i < separate.length; i++) layers.push(separate[i])
  return layers
}
