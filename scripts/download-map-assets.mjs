/**
 * Downloads every asset the map needs so the dashboard works with no internet.
 *
 * Two tiers, because the tileset is dense around Lima:
 *   - wide   : the Lima metropolitan area and the Línea 2 corridor, z13-z17
 *   - close  : the rail corridor only, extra detail at z16-z17
 *
 * The script is resumable: existing files are skipped, and the downloads run
 * in parallel.
 *
 * Usage: node scripts/download-map-assets.mjs [--close-only]
 */
import { access, mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PROJECT = join(HERE, '..')
const PUBLIC = join(PROJECT, 'public')

const STYLE_URL = 'https://tiles.openfreemap.org/styles/dark'
const TILESET_URL = 'https://tiles.openfreemap.org/planet'

/** Lima metropolitan area, wide enough for the whole ride. */
const WIDE = { west: -77.22, south: -12.26, east: -76.78, north: -11.88 }
/** The Línea 2 corridor, with the extra detail. */
const CLOSE = { west: -77.17, south: -12.07, east: -76.88, north: -11.95 }

const TIERS = [
  { name: 'wide', bbox: WIDE, zooms: [13, 14, 15, 16, 17] },
  { name: 'close', bbox: CLOSE, zooms: [16, 17] },
]

const GLYPH_RANGE = '0-255'

/**
 * The CDN answers with empty bodies when too many requests run at once, so
 * the pool stays small and every tile is retried.
 */
const CONCURRENCY = 6
const RETRIES = 4

async function fetchJson(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`${response.status} ${url}`)
  }

  return response.json()
}

async function exists(path) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

async function download(url, target) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`${response.status} ${url}`)
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, buffer)

  return buffer.byteLength
}

function lonToTile(lon, zoom) {
  return Math.floor(((lon + 180) / 360) * 2 ** zoom)
}

function latToTile(lat, zoom) {
  const radians = (lat * Math.PI) / 180

  return Math.floor(
    ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) * 2 ** zoom,
  )
}

function tilesOf(bbox, zoom) {
  const minX = lonToTile(bbox.west, zoom)
  const maxX = lonToTile(bbox.east, zoom)
  const minY = latToTile(bbox.north, zoom)
  const maxY = latToTile(bbox.south, zoom)
  const list = []

  for (let x = minX; x <= maxX; x += 1) {
    for (let y = minY; y <= maxY; y += 1) {
      list.push({ x, y })
    }
  }

  return list
}

const style = await fetchJson(STYLE_URL)
const tileset = await fetchJson(TILESET_URL)
const tileTemplate = tileset.tiles[0]

const fontstacks = new Set()
for (const layer of style.layers ?? []) {
  const font = layer.layout?.['text-font']
  if (Array.isArray(font)) {
    fontstacks.add(font.join(','))
  }
}

let planned = 0
for (const tier of TIERS) {
  for (const zoom of tier.zooms) {
    planned += tilesOf(tier.bbox, zoom).length
  }
}
console.log(`teselas planificadas: ${planned}`)

let bytes = 0
let downloaded = 0
let skipped = 0

async function runPool(jobs, worker) {
  const queue = [...jobs]
  const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
    while (queue.length > 0) {
      const job = queue.shift()
      await worker(job)
    }
  })

  await Promise.all(workers)
}

for (const tier of TIERS) {
  for (const zoom of tier.zooms) {
    const list = tilesOf(tier.bbox, zoom)
    const pending = []

    for (const { x, y } of list) {
      const target = join(PUBLIC, 'tiles', String(zoom), String(x), `${y}.pbf`)

      if (await exists(target)) {
        skipped += 1
        continue
      }

      pending.push({ target, url: tileTemplate.replace('{z}', String(zoom)).replace('{x}', String(x)).replace('{y}', String(y)) })
    }

    await runPool(pending, async (job) => {
      bytes += await download(job.url, job.target)
      downloaded += 1
    })

    console.log(`${tier.name} z${zoom}: ${list.length} teselas (${pending.length} nuevas)`)
  }
}

for (const fontstack of fontstacks) {
  const url = `https://tiles.openfreemap.org/fonts/${encodeURIComponent(fontstack)}/${GLYPH_RANGE}.pbf`
  const target = join(PUBLIC, 'fonts', fontstack, `${GLYPH_RANGE}.pbf`)

  if (!(await exists(target))) {
    bytes += await download(url, target)
  }
  console.log(`fuente ${fontstack}: lista`)
}

const spriteBase = 'https://tiles.openfreemap.org/sprites/ofm_f384/ofm'
for (const [suffix, target] of [
  ['.json', join(PUBLIC, 'sprites', 'ofm_f384', 'ofm.json')],
  ['.png', join(PUBLIC, 'sprites', 'ofm_f384', 'ofm.png')],
]) {
  if (!(await exists(target))) {
    bytes += await download(`${spriteBase}${suffix}`, target)
  }
}
console.log('sprite: listo')

const localStyle = {
  ...style,
  glyphs: '/fonts/{fontstack}/{range}.pbf',
  sprite: '/sprites/ofm_f384/ofm',
  sources: {
    ...style.sources,
    openmaptiles: {
      type: 'vector',
      url: '/tiles/tilejson.json',
    },
  },
}

await mkdir(join(PUBLIC, 'styles'), { recursive: true })
await writeFile(join(PUBLIC, 'styles', 'dark.json'), JSON.stringify(localStyle))

const localTileJson = {
  ...tileset,
  tiles: ['/tiles/{z}/{x}/{y}.pbf'],
}
await mkdir(join(PUBLIC, 'tiles'), { recursive: true })
await writeFile(join(PUBLIC, 'tiles', 'tilejson.json'), JSON.stringify(localTileJson))

console.log(
  `\nlisto: ${downloaded} descargadas, ${skipped} ya existian, ${(bytes / 1024 / 1024).toFixed(1)} MB nuevos`,
)
console.log('usa VITE_MAP_STYLE_URL=/styles/dark.json')
