# Deployment of the HITACHI frontend on the AGX

The dashboard is a static SPA served by Nginx. Nginx is also the reverse
proxy of the AGX services, so the browser resolves exactly one host: the
one that served the page.

```
Operator browser
      |
      |  http://<AGX-LAN-IP>:3333
      v
+------------------+          +------------------+
| hitachi-frontend|          | AGX Core        |
| Nginx + SPA     |  /api/   | uvicorn :8000   |
| host port 3333  |--------->|                 |
| container :8080 |  /ws/    +------------------+
|                  |          +------------------+
|                  |  /mediamtx/| MediaMTX       |
|                  |--------->| WebRTC :8889    |
+------------------+          +------------------+
```

---

## 1. The address of the dashboard

```
http://<AGX-LAN-IP>:3333
```

The port `3333` is published on **every interface** of the AGX, so the
operators reach it from the LAN.

> **`127.0.0.1` is not a browser endpoint.**
> The address `127.0.0.1` (or `localhost`) inside the browser means *the
> operator's own machine*, not the AGX. A configuration that resolves
> `127.0.0.1` in the browser points at the wrong host and never reaches
> the train. The same applies to the Tailscale addresses of the
> development network: they are not reachable from the operations LAN.
>
> This is why the production bundle carries no AGX address at all: the
> browser only ever asks for paths (`/api/...`, `/ws/...`,
> `/mediamtx/...`) on the origin that served the page.

The only address that has to be reachable from the browser is the WebRTC
media, which does **not** go through Nginx: MediaMTX publishes its ICE
candidates on the LAN (`192.168.18.17`) and listens on the ICE ports
`:8189` (UDP and TCP). The browser must reach those ports directly.

---

## 2. What is proxied

| Path | Upstream | Notes |
|---|---|---|
| `/` and every SPA route | the built bundle | fallback to `index.html`, never cached |
| `/assets/…` | the built bundle | hashed names, cached for a year, immutable |
| `/api/…` | AGX Core `:8000` | REST, media transfers and the MJPEG feed of the pantograph |
| `/health` | AGX Core `:8000` | liveness of the AGX Core |
| `/openapi.json` | AGX Core `:8000` | the API explorer reads the live surface |
| `/ws/…` | AGX Core `:8000` | the sensor stream, a long lived WebSocket |
| `/mediamtx/…` | MediaMTX `:8889` | the WHEP sessions of `gopro_cam1`, `gopro_cam2` and `gopro_cam3` |
| `/gopro_cam…/…` | MediaMTX `:8889` | the same media server without the prefix |
| `/healthz` | Nginx itself | liveness of the container |

The MJPEG feed and the WHEP sessions are proxied **without buffering**:
a buffered stream would freeze the preview until the stream ends.

---

## 3. Local build

```bash
cd frontend
npm ci
npm run build     # tsc -b && vite build
npm run lint      # oxlint
```

The local bundle is served by Vite in development:

```bash
npm run dev       # http://localhost:5173
```

The dev server proxies the AGX services itself, so the browser keeps the
same contract in development and in production. The upstream is a
development override:

```bash
# frontend/.env.local
VITE_API_PROXY=true
VITE_API_HOST=192.168.18.17
VITE_API_PORT=8000
```

`VITE_API_HOST` may be a hostname, an IP or a full `http(s)://` origin.
With `VITE_API_PROXY=false` the browser talks to the AGX directly and
`VITE_API_HOST` becomes mandatory.

---

## 4. Deployment on the AGX

```bash
cd frontend
docker compose up -d --build
```

The compose file:

- publishes `0.0.0.0:3333` to the container port `8080`;
- reaches the AGX Core and MediaMTX through `host.docker.internal`, which
  is mapped to the host gateway, because both run on the host of the AGX;
- runs the container read only, with `/tmp` and `/var/cache/nginx` as
  tmpfs, and without the privilege escalation flag;
- restarts the container unless it is stopped on purpose;
- checks the liveness of the container with `/healthz`.

### The offline map

The tile set is a generated download of about 30 000 files, so it is not
baked into the image. It is mounted read only instead:

```bash
# once, on the AGX
node scripts/download-map-assets.mjs
```

To run the dashboard with no internet, build with the local style:

```bash
VITE_MAP_STYLE_URL=/styles/dark.json docker compose up -d --build
```

Without that override the map uses the online style
(`https://tiles.openfreemap.org/styles/dark`).

---

## 5. Health checks

```bash
# the container is alive
curl -s http://<AGX-LAN-IP>:3333/healthz

# the AGX Core is alive and reachable through the proxy
curl -s http://<AGX-LAN-IP>:3333/health

# the state of the container
docker compose ps
```

`/healthz` only proves that Nginx answers. It deliberately does not
depend on the AGX services: a stopped upstream must not restart the
frontend in a loop.

---

## 6. Rollback

The image is tagged, so a rollback is a rebuild of the previous commit:

```bash
git log --oneline -5 frontend/
git checkout <previous-commit> -- frontend/
cd frontend && docker compose up -d --build
```

The static bundle is replaced atomically by the container restart, so the
rollback takes effect in a few seconds and the previous image stays in
the daemon until it is pruned.

To stop the deployment without removing it:

```bash
docker compose stop
```

---

## 7. The overrides

The bundle is built at build time, because Vite resolves `import.meta.env`
when it builds. The overrides are explicit build arguments of the compose
file:

| Argument | Default | Meaning |
|---|---|---|
| `VITE_API_PROXY` | `true` | same-origin. Leave it on |
| `VITE_MAP_STYLE_URL` | the online dark style | `/styles/dark.json` for the offline map |
| `VITE_MEDIA_PATHS` | `gopro_cam1,gopro_cam2` | the fallback paths of the camera catalogue |

The Dockerfile also accepts `VITE_API_HOST` and `VITE_MEDIAMTX_HOST`.
They are empty by default, and they exist only to develop the bundle
against a remote AGX. A production bundle never needs them.
