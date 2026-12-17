import { build } from 'esbuild'
import { inlineFleet } from './fleet/pack.mjs'
import { mkdir, readFile, writeFile, rename, unlink } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'

// D04: Builds a modular HTTPS/localhost distribution with content-hashed assets,
// SHA-256 pack manifest, and atomic Service Worker offline cache alongside Classic Arclight.html.
const outDir = 'dist'
// Leave the last playable generation available throughout compilation.
await mkdir(join(outDir, 'assets'), { recursive: true })

const result = await build({
  entryPoints: ['src/main.js', 'src/ui.css'],
  bundle: true, plugins: [inlineFleet],
  minify: true,
  format: 'esm',
  target: 'es2021',
  outdir: outDir,
  entryNames: '[name]-[hash]',
  assetNames: 'assets/[name]-[hash]',
  publicPath: './',
  loader: { '.webp': 'file', '.jpg': 'file', '.woff2': 'file', '.mp3': 'file', '.glb': 'dataurl' },
  write: false,
  metafile: true,
  legalComments: 'none'
})

const outputs = Object.keys(result.metafile.outputs).map(p => p.replaceAll('\\', '/'))
const mainJs = outputs.find(p => /main-.*\.js$/.test(p)).replace(/^dist\//, './')
const mainCss = outputs.find(p => /ui-.*\.css$/.test(p)).replace(/^dist\//, './')

const rawHtml = await readFile('src/index.html', 'utf8')
const fflateNotice = (await readFile('tools/fleet/fflate-LICENSE.txt','utf8')).replaceAll('\r\n','\n')
const modularHtml = (rawHtml+'\n<!-- fflate\n'+fflateNotice+'-->\n')
  .replace('<style>/*css*/</style>', `<link rel="stylesheet" href="${mainCss}">`)
  .replace('<script>/*js*/</script>', `<script type="module" src="${mainJs}"></script>\n<script>if('serviceWorker' in navigator && location.protocol!=='file:' && !location.search.includes('nosw=1')){const hadCtrl=Boolean(navigator.serviceWorker.controller);let swReloaded=false;if(hadCtrl){navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!swReloaded){swReloaded=true;location.reload()}})}navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update().catch(()=>{})).catch(()=>{})}</script>`)

// Assemble the whole pack before touching entry points. Use identical paths
// and hashes on Windows and Linux, including the binary voice files.
const files = new Map(result.outputFiles.map(f => [
  relative(outDir, f.path).replaceAll('\\', '/'), f.contents
]))
if (![mainJs, mainCss].every(ref => files.has(ref.slice(2)))) throw new Error('Missing game entry point')
files.set('index.html', Buffer.from(modularHtml))
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const manifest = { schema: 1, generation: new Date().toISOString(), packs: {} }
for (const path of [...files.keys()].sort()) {
  const bytes = files.get(path)
  manifest.packs[path] = { bytes: bytes.length, sha256: hash(bytes) }
}
const digest = hash(JSON.stringify(manifest.packs))
manifest.id = 'arclight-neon-' + digest.slice(0, 12)
const manifestText = JSON.stringify(manifest, null, 2) + '\n'
const integrity = Object.fromEntries([...files].map(([path, bytes]) => [
  './' + path, 'sha256-' + createHash('sha256').update(bytes).digest('base64')
]))
const sw = `const CACHE_NAME = '${manifest.id}';
const integrity = ${JSON.stringify(integrity)};
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const batch = Object.entries(integrity).map(([path, hash]) =>
      new Request(new URL(path, self.registration.scope), {cache: 'reload', integrity: hash}));
    batch.push(new Request(new URL('./pack-manifest.json', self.registration.scope), {cache:'reload'}));
    await cache.addAll(batch);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const old = (await caches.keys()).filter(k => k.startsWith('arclight-neon-') && k !== CACHE_NAME);
    // Keep the preceding pack while a tab may still request its hashed assets.
    await Promise.all(old.slice(0, -1).map(k => caches.delete(k)));
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const index = new URL('index.html', self.registration.scope);
    const home = url.pathname === new URL(self.registration.scope).pathname || url.pathname === index.pathname;
    if (home) {
      try {
        const fresh = await fetch(req, { cache: 'no-cache' });
        if (fresh && fresh.ok) return fresh;
      } catch {}
      const hit = await cache.match(index.href);
      if (hit) return hit;
      return fetch(req);
    }
    const hit = await cache.match(req);
    if (hit) return hit;
    if (!home && /-[A-Z0-9]{8}[.]/.test(url.pathname)) {
      const previous = await caches.match(req);
      if (previous) return previous;
    }
    return fetch(req);
  })());
});
`
// CI validates the checked-in pack before any rebuild can hide stale output.
if (process.argv.includes('--verify')) {
  const stored = JSON.parse(await readFile(join(outDir, 'pack-manifest.json'), 'utf8'))
  const normalized = bytes => Buffer.from(bytes).toString('utf8').replaceAll('\r\n', '\n')
  if (Object.keys(stored.packs).length !== files.size) throw new Error('Stale modular pack file list')
  // esbuild's entry name can vary across checkout paths and OS line endings
  // even for identical output bytes. Validate the dependency references too.
  const paths = Object.keys(stored.packs)
  const entry = x => x.replace(/-[A-Z0-9]{8}(?=\.(?:js|css)$)/, '')
  const aliases = new Map()
  for (const path of files.keys()) {
    const diskPath = paths.find(p => entry(p) === entry(path))
    if (!diskPath) throw new Error('Missing modular member: ' + path)
    aliases.set(path, diskPath)
  }
  for (const [path, bytes] of files) {
    const diskPath = aliases.get(path)
    const disk = await readFile(join(outDir, diskPath))
    const expected = stored.packs[diskPath]
    if (expected.sha256 !== hash(disk) || expected.bytes !== disk.length) throw new Error('Pack integrity failure: ' + path)
    if (path === 'index.html') {
      let index = normalized(bytes)
      for (const [built, actual] of aliases) {
        if (built !== actual) index = index.replaceAll('./' + built, './' + actual)
      }
      if (normalized(disk) !== index) throw new Error('Outdated or broken entry document')
    } else if (!disk.equals(bytes)) throw new Error('Outdated dist file: ' + path)
  }
  const worker = await readFile(join(outDir, 'sw.js'), 'utf8')
  const savedId = 'arclight-neon-' + hash(JSON.stringify(stored.packs)).slice(0, 12)
  if (stored.id !== savedId || !worker.includes(savedId)) throw new Error('Cache generation mismatch')
  for (const entry of Object.values(stored.packs)) {
    const sri = 'sha256-' + Buffer.from(entry.sha256, 'hex').toString('base64')
    if (!worker.includes(sri)) throw new Error('Missing service worker integrity record')
  }
  console.log('Verified modular pack and service worker against source, ' + files.size + ' files')
  process.exit(0)
}
let previous = {}
try {
  previous = JSON.parse(await readFile(join(outDir, 'pack-manifest.json'), 'utf8')).packs || {}
} catch (e) {
  if (e.code !== 'ENOENT') throw e
}
async function publish(path, data) {
  const dest = join(outDir, path)
  const temp = dest + '.' + process.pid + '.new'
  await writeFile(temp, data)
  await rename(temp, dest)
}
for (const [path, data] of files) if (path !== 'index.html') await publish(path, data)
await publish('index.html', modularHtml)
await publish('pack-manifest.json', manifestText)
await publish('sw.js', sw)
const cfHeaders = `/
  Cache-Control: no-cache

/index.html
  Cache-Control: no-cache

/sw.js
  Cache-Control: no-cache

/pack-manifest.json
  Cache-Control: no-cache

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/main-*.js
  Cache-Control: public, max-age=31536000, immutable

/ui-*.css
  Cache-Control: public, max-age=31536000, immutable
`
await publish('_headers', cfHeaders)
// Only prune unchanged, previously generated files inside our own distribution.
for (const [path, meta] of Object.entries(previous)) {
  if (files.has(path) || !/^(assets\/)?[\w.-]+-[A-Z0-9]{8}\.[a-z0-9]+$/.test(path)) continue
  const file = join(outDir, path)
  const bytes = await readFile(file).catch(() => null)
  if (bytes && hash(bytes) === meta.sha256) await unlink(file)
}
console.log(`Built modular offline dist/ (${manifest.id}, ${files.size} files + sw.js + pack-manifest.json)`)
