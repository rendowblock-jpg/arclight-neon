import { build } from 'esbuild'
import { mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

// D04: Builds a modular HTTPS/localhost distribution with content-hashed assets,
// SHA-256 pack manifest, and atomic Service Worker offline cache alongside Classic Arclight.html.
const outDir = 'dist'
await rm(outDir, { recursive: true, force: true })
await mkdir(join(outDir, 'assets'), { recursive: true })

const result = await build({
  entryPoints: ['src/main.js', 'src/ui.css'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2021',
  outdir: outDir,
  entryNames: '[name]-[hash]',
  assetNames: 'assets/[name]-[hash]',
  publicPath: './',
  loader: { '.webp': 'file', '.jpg': 'file', '.woff2': 'file', '.mp3': 'file' },
  metafile: true,
  legalComments: 'none'
})

const outputs = Object.keys(result.metafile.outputs).map(p => p.replaceAll('\\', '/'))
const mainJs = outputs.find(p => /main-.*\.js$/.test(p)).replace(/^dist\//, './')
const mainCss = outputs.find(p => /ui-.*\.css$/.test(p)).replace(/^dist\//, './')

const rawHtml = await readFile('src/index.html', 'utf8')
const modularHtml = rawHtml
  .replace('<style>/*css*/</style>', `<link rel="stylesheet" href="${mainCss}">`)
  .replace('<script>/*js*/</script>', `<script type="module" src="${mainJs}"></script>\n<script>if('serviceWorker' in navigator && location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').catch(()=>{})}</script>`)

await writeFile(join(outDir, 'index.html'), modularHtml)

// Compute SHA-256 manifest for every built asset
const files = []
async function collect(dir, prefix = '') {
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name)
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) await collect(full, rel)
    else files.push({ path: rel, full })
  }
}
await collect(outDir)

const manifest = {
  schema: 1,
  generation: new Date().toISOString(),
  packs: {}
}
const cacheUrls = ['./', './index.html']
for (const f of files) {
  const buf = await readFile(f.full)
  const sha256 = createHash('sha256').update(buf).digest('hex')
  manifest.packs[f.path] = { bytes: buf.length, sha256 }
  if (f.path !== 'index.html') cacheUrls.push('./' + f.path)
}
const genHash = createHash('sha256').update(JSON.stringify(manifest.packs)).digest('hex').slice(0, 12)
manifest.id = 'arclight-neon-' + genHash
await writeFile(join(outDir, 'pack-manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

// Atomic staging-cache Service Worker: installs full generation before activating and prunes stale caches.
const sw = `const CACHE_NAME = '${manifest.id}';
const PRECACHE = ${JSON.stringify([...cacheUrls, './pack-manifest.json'])};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('arclight-neon-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
      if (res && res.ok && new URL(event.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, copy)).catch(() => {});
      }
      return res;
    }))
  );
});
`
await writeFile(join(outDir, 'sw.js'), sw)
console.log(`Built modular offline dist/ (${manifest.id}, ${files.length} files + sw.js + pack-manifest.json)`)
