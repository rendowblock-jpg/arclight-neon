import { build } from 'esbuild'
import { inlineFleet } from './fleet/pack.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const file = path => readFile(path, 'utf8')
const pack = async entry => {
  const out = await build({
    entryPoints: [entry],
    minify: true,
    write: false,
    bundle: true, plugins: [inlineFleet],
    target: 'es2021',
    loader: { '.webp': 'dataurl', '.jpg': 'dataurl', '.woff2': 'dataurl', '.mp3': 'dataurl', '.glb': 'dataurl' },
    legalComments: 'none'
  })
  return out.outputFiles[0].text
}

export async function assemble(outputPath = 'Arclight.html') {
  const [js, css, html, license, ...fonts] = await Promise.all([
    pack('src/main.js'),
    pack('src/ui.css'),
    file('src/index.html'),
    file('node_modules/three/LICENSE'),
    file('tools/fleet/fflate-LICENSE.txt'),
    ...['orbitron', 'space-grotesk', 'ibm-plex-mono'].map(f => file('node_modules/@fontsource/' + f + '/LICENSE'))
  ])
  const notices = [license, ...fonts].join('\n\n').replaceAll('--', '–')
  const page = html.replace('/*css*/', () => css).replace('/*js*/', () => js)
  const payload = (page + '\n<!--\n' + notices + '\n-->').replaceAll('\r\n', '\n')
  let sha256 = createHash('sha256').update(Buffer.from(payload, 'utf8')).digest('hex')
  if (process.argv.includes('--verify')) {
    const checkedIn = await file(outputPath)
    sha256 = createHash('sha256').update(checkedIn).digest('hex')
    if (checkedIn.replaceAll('\r\n', '\n') !== payload.replaceAll('\r\n', '\n')) {
      throw new Error('Standalone bundle is stale. Run npm run build.')
    }
  } else {
    await writeFile(outputPath, payload)
  }
  console.log(`${process.argv.includes('--verify') ? 'Verified' : 'Built'} offline ${outputPath}  ${(page.length / 1e6).toFixed(2)} MB  sha256=${sha256}`)
  return { outputPath, bytes: Buffer.byteLength(payload, 'utf8'), sha256 }
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isEntry) {
  const outIdx = process.argv.indexOf('--out')
  const target = outIdx >= 0 && process.argv[outIdx + 1] ? process.argv[outIdx + 1] : 'Arclight.html'
  await assemble(target)
}
