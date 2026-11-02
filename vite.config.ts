import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const apiHost = env.VITE_API_HOST ?? '100.105.57.2'
  const apiPort = env.VITE_API_PORT ?? '8000'
  const apiTarget = `http://${apiHost}:${apiPort}`

  const mediamtxHost = env.VITE_MEDIAMTX_HOST ?? apiHost
  const mediamtxPort = env.VITE_MEDIAMTX_PORT ?? '8889'
  const mediamtxTarget = `http://${mediamtxHost}:${mediamtxPort}`
  const proxy: Record<string, ProxyOptions> = {
    // Same-origin proxy: the browser only ever talks to the frontend server.
    '^/(health|api|ws)': {
      target: apiTarget,
      changeOrigin: true,
      ws: true,
    },
    // MediaMTX keeps its own paths under a prefix so the WHEP routes
    // never collide with the application routes.
    '^/mediamtx': {
      target: mediamtxTarget,
      changeOrigin: true,
      ws: true,
      rewrite: (path) => path.replace(/^\/mediamtx/, ''),
      configure: (proxy) => {
        // MediaMTX answers a WHEP session with the absolute path of the
        // new resource. Without the prefix the browser would try to
        // DELETE it against the frontend server instead of the media server.
        proxy.on('proxyRes', (proxyRes) => {
          const location = proxyRes.headers.location

          if (location && location.startsWith('/') && !location.startsWith('/mediamtx')) {
            proxyRes.headers.location = `/mediamtx${location}`
          }
        })
      },
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    // MapLibre ships a separate worker module for vector tiles. Vite's
    // dependency optimizer rewrites its URL and the worker 404s, so the
    // library is excluded from the optimizer.
    optimizeDeps: {
      exclude: ['maplibre-gl'],
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy,
    },
    preview: { proxy },
  }
})
