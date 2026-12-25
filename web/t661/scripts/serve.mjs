// Local static preview only. The real preview is the auth-gated Worker on Sites.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../assets/', import.meta.url))
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '0.0.0.0'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    let path = decodeURIComponent(url.pathname)
    if (path === '/' || path.endsWith('/')) path += 'index.html'
    const file = normalize(join(root, path))
    if (file !== root.replace(/\/$/, '') && !file.startsWith(root)) {
      res.writeHead(403)
      res.end('Forbidden')
      return
    }
    const info = await stat(file).catch(() => null)
    if (!info || !info.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not found')
      return
    }
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    res.end(data)
  } catch {
    res.writeHead(500)
    res.end('Server error')
  }
}).listen(port, host, () => console.log(`static preview on http://${host}:${port}`))
