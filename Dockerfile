# syntax=docker/dockerfile:1

# =====================================================================
# HITACHI frontend - build stage
# =====================================================================
FROM node:24-alpine AS build

WORKDIR /app

# The lockfile is the only thing that decides the dependency tree, so the
# dependency layer survives every change in the sources.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# The bundle is same-origin: the browser resolves nothing but the host
# that served the page, and Nginx proxies the AGX services.
#
# The overrides are explicit and empty by default, so no AGX address and
# no localhost is ever baked into the image. Vite resolves
# import.meta.env at build time, so they are arguments and not runtime
# environment variables.
ARG VITE_API_PROXY=true
ARG VITE_API_HOST=""
ARG VITE_MEDIAMTX_HOST=""
ARG VITE_MEDIA_PATHS="gopro_cam1,gopro_cam2"
ARG VITE_MAP_STYLE_URL="https://tiles.openfreemap.org/styles/dark"
ENV VITE_API_PROXY=${VITE_API_PROXY} \
    VITE_API_HOST=${VITE_API_HOST} \
    VITE_MEDIAMTX_HOST=${VITE_MEDIAMTX_HOST} \
    VITE_MEDIA_PATHS=${VITE_MEDIA_PATHS} \
    VITE_MAP_STYLE_URL=${VITE_MAP_STYLE_URL}

RUN npm run build

# =====================================================================
# HITACHI frontend - runtime stage
# =====================================================================
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

# The image ships a default server on the same port: it would answer
# before the application does.
RUN rm -f /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
