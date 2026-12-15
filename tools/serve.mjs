import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png'
}

const distDir = resolve('dist')
const port = Number(process.argv[2] || 4173)

const server = createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0]
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
    const full = resolve(distDir, rel)
    if (!full.startsWith(distDir + sep)) {
      res.writeHead(403).end('Forbidden')
      return
    }
    const data = await readFile(full)
    res.writeHead(200, {
      'Content-Type': MIME[extname(full)] || 'application/octet-stream',
      'Cache-Control': ['index.html','pack-manifest.json','sw.js'].includes(rel) ? 'no-cache' : 'public, max-age=31536000, immutable'
    })
    res.end(data)
  } catch {
    res.writeHead(404).end('Not found')
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`ARCLIGHT-NEON serving dist/ at http://127.0.0.1:${port}/`)
})
