import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })

const errors: string[] = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 160))
})
page.on('pageerror', (e) => errors.push(`pageerror ${e.message.slice(0, 160)}`))

await page.goto('http://localhost:5174/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForSelector('canvas.maplibregl-canvas', { timeout: 60000 })
await page.waitForTimeout(12000)

const model = await page.evaluate(`(() => {
  const canvases = Array.from(document.querySelectorAll('canvas'))
  const three = canvases.filter((c) => !c.className.includes('maplibre'))
  return {
    totalCanvases: canvases.length,
    threeCanvases: three.length,
    threeSizes: three.map((c) => c.width + 'x' + c.height),
  }
})()`)

console.log('=== canvas ===')
console.log(JSON.stringify(model, null, 2))

const panel = page
  .locator('section')
  .filter({ has: page.getByRole('heading', { name: '3D train' }) })
  .first()

if (await panel.count()) {
  await panel.scrollIntoViewIfNeeded()
  await page.waitForTimeout(3000)
  await panel.screenshot({ path: 'front-verify-train3d.png' })
  console.log('captura del visor 3D guardada')
} else {
  console.log('no se encontro el panel 3D train')
  const headings = await page.locator('h2').allTextContents()
  console.log('titulos:', headings.join(' | '))
}

console.log(`errores: ${errors.length}`)
;[...new Set(errors)].slice(0, 6).forEach((e) => console.log(' -', e))

await page.screenshot({ path: 'front-verify-dashboard.png' })
await browser.close()
