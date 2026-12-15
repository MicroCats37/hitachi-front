import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

/**
 * Builds an upstream origin for the dev proxy.
 *
 * The host may be a bare hostname, an IP or a full origin. The port is only
 * applied when the host does not carry one, so the proxy target is always
 * unambiguous.
 *
 * The address is a server side target: the browser never sees it, because
 * the dev proxy answers on the same origin as the app.
 */
function resolveUpstream(host: string | undefined, port: string): string {
  const candidate = host?.trim() || 'localhost'
  const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(candidate) ? candidate : `http://${candidate}`
  const url = new URL(withScheme)

  if (!url.port) {
    url.port = port
  }

  return url.origin
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // The upstream of the dev proxy. It is a development override: the
  // production bundle never resolves it.
  const apiTarget = resolveUpstream(env.VITE_API_HOST, env.VITE_API_PORT ?? '8000')
  const mediamtxTarget = resolveUpstream(
    env.VITE_MEDIAMTX_HOST ?? env.VITE_API_HOST,
    env.VITE_MEDIAMTX_PORT ?? '8889',
  )

  const proxy: Record<string, ProxyOptions> = {
    // Same-origin proxy: the browser only ever talks to the frontend server.
    // The OpenAPI document is served here too, so the API explorer reads the
    // live surface of the AGX instead of a copy of it.
    // The trailing slashes keep `/api` and `/ws` free for the SPA routes.
    '^/(health|api/|ws/|openapi\\.json)': {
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
