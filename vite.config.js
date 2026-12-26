import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Keep the paused edition out of local previews and the production build.
function redirectPatent(server) {
  server.middlewares.use((req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname !== '/patent' && !url.pathname.startsWith('/patent/')) return next()
    res.writeHead(302, { Location: '/' + url.search })
    res.end()
  })
}

export default defineConfig({
  plugins: [react(), {
    name: 'patent-directory',
    configureServer: redirectPatent,
    configurePreviewServer: redirectPatent,
  }],
})
