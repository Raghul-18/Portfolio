import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { env } from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* Verso has its own repo and deployment; vercel.json shows it at /verso/.
   On this computer the same address reads the Verso repo next to this one. */
const site = env.VERSO_SITE || '../verso-android/website'
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf' }
const serveVerso = server => {
  server.middlewares.use(async (req, res, next) => {
    const path = decodeURIComponent(req.url.split('?')[0])
    if (!path.startsWith('/verso/')) return next()
    const file = normalize(path.slice(7) || 'index.html')
    if (file.startsWith('..')) return next()
    try {
      const body = await readFile(join(site, file))
      res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
      res.end(body)
    } catch { res.statusCode = 404; res.end('Not found in the Verso site') }
  })
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), { name: 'verso', configureServer: serveVerso, configurePreviewServer: serveVerso }],
})
