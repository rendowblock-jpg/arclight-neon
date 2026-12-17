import {readFile} from 'node:fs/promises'
import {gzipSync} from 'three/examples/jsm/libs/fflate.module.js'

// Identical bytes on CI and Windows. No CDN, blob URLs or new network requests.
// Only the airframe being inspected is decompressed at runtime.
export const inlineFleet = {
  name:'inline-airframes',
  setup(build) {
    build.onLoad({filter:/[\\/]models[\\/]fleet[\\/]\d\d\.glb$/},async ({path})=>{
      const source = new Uint8Array(await readFile(path))
      const bytes = gzipSync(source,{level:8,mtime:0})
      return {loader:'text',contents:'data:application/gzip;base64,'+Buffer.from(bytes).toString('base64')}
    })
  }
}
