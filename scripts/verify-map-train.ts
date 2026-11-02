import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

const failed: string[] = []
page.on('response', (r) => {
  if (r.status() >= 400) failed.push(`${r.status()} ${r.url().slice(0, 140)}`)
})
page.on('pageerror', (e) => failed.push(`pageerror ${e.message.slice(0, 200)}`))

await page.goto('http://localhost:5174/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForSelector('canvas.maplibregl-canvas', { timeout: 60000 })
await page.waitForTimeout(14000)

const probe = await page.evaluate(`(() => {
  const t = window.__hitachiTrainLayer
  if (!t) return { present: false }
  const out = { present: true, loaded: t.loaded, loadError: t.loadError, hasPose: t.hasPose }
  if (t.ndc && t.mapNdc) {
    out.ndc = t.ndc
    out.mapNdc = t.mapNdc
    out.deltaX = Math.abs(t.ndc.x - t.mapNdc.x)
    out.deltaY = Math.abs(t.ndc.y - t.mapNdc.y)
  }
  if (t.variantB && t.mapNdc) {
    out.variantB = t.variantB
    out.deltaB = {
      x: Math.abs(t.variantB.x - t.mapNdc.x),
      y: Math.abs(t.variantB.y - t.mapNdc.y),
    }
  }
  return out
})()`)

console.log('=== CAPA DEL TREN 3D ===')
console.log(JSON.stringify(probe, null, 2))

const mapPanel = page
  .locator('section')
  .filter({ has: page.getByRole('heading', { name: 'Route' }) })
  .first()

if (await mapPanel.count()) {
  await mapPanel.screenshot({ path: 'front-verify-map-train.png' })
  console.log('captura del mapa guardada')
}

console.log(`\nfallos: ${failed.length}`)
;[...new Set(failed)].slice(0, 6).forEach((f) => console.log(' -', f))

await browser.close()
