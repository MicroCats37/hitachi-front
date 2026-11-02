import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

const errors: string[] = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push(`pageerror ${e.message.slice(0, 160)}`))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`${r.status()} ${r.url().slice(0, 140)}`)
})

await page.goto('http://localhost:5174/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForSelector('canvas.maplibregl-canvas', { timeout: 60000 })
await page.waitForTimeout(10000)

const report = await page.evaluate(`(() => {
  const map = window.__hitachiMap
  const text = document.body.innerText

  const trainFeatures = map.querySourceFeatures('train-body')
  const positionFeatures = map.querySourceFeatures('position')
  const rendered = map.queryRenderedFeatures(undefined, { layers: ['train-body-extrusion'] })

  return {
    samplesText: (text.match(/Samples\\s*(\\d+)/) || [])[1] ?? null,
    distanceText: (text.match(/Distance\\s*([\\d.]+ km)/) || [])[1] ?? null,
    positionSourceFeatures: positionFeatures.length,
    trainSourceFeatures: trainFeatures.length,
    renderedTrainFeatures: rendered.length,
    layers: map.getStyle().layers.map((l) => l.id).filter((id) => id.includes('train') || id.includes('route') || id.includes('position') || id.includes('building')),
  }
})()`)

console.log('=== ESTADO ===')
console.log(JSON.stringify(report, null, 2))

const check = await page.evaluate(`(() => {
  const map = window.__hitachiMap
  const train = map.querySourceFeatures('train-body')
  const position = map.querySourceFeatures('position')
  if (!train.length || !position.length) return { comparable: false }

  const poly = train[0].geometry.coordinates[0]
  const centroid = poly.reduce((acc, p) => [acc[0] + p[0] / poly.length, acc[1] + p[1] / poly.length], [0, 0])
  const pos = position[0].geometry.coordinates

  const trainPixel = map.project(centroid)
  const positionPixel = map.project(pos)

  return {
    comparable: true,
    centroid: centroid.map((v) => Number(v.toFixed(8))),
    position: pos.map((v) => Number(v.toFixed(8))),
    trainPixel: { x: Math.round(trainPixel.x), y: Math.round(trainPixel.y) },
    positionPixel: { x: Math.round(positionPixel.x), y: Math.round(positionPixel.y) },
    deltaPixels: {
      x: Math.round(Math.abs(trainPixel.x - positionPixel.x)),
      y: Math.round(Math.abs(trainPixel.y - positionPixel.y)),
    },
  }
})()`)

console.log('\n=== POSICION DEL TREN vs MARCADOR ===')
console.log(JSON.stringify(check, null, 2))

console.log(`\nerrores: ${errors.length}`)
;[...new Set(errors)].slice(0, 6).forEach((e) => console.log(' -', e.slice(0, 160)))

await page.screenshot({ path: 'front-verify-map.png' })
await browser.close()
