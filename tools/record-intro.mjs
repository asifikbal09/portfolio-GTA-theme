// Capture a frame-by-frame contact sheet of the Loader + Hero intro at any viewport.
// Usage: node tools/record-intro.mjs <url> [width=1440] [height=900] [outDir=.measure/intro-local] [delayAssetsMs=0]
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const [
  url = 'http://localhost:5180/',
  wArg = '1440',
  hArg = '900',
  outDir = '.measure/intro-local',
  delayArg = '0',
] = process.argv.slice(2)
const width = Number(wArg)
const height = Number(hArg)
const delayMs = Number(delayArg)

mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})
const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' })
const page = await ctx.newPage()

const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console.error: ${m.text()}`)
})

if (delayMs > 0) {
  await page.route('**/*.avif', async (route) => {
    await new Promise((r) => setTimeout(r, delayMs))
    await route.continue()
  })
}

const t0 = Date.now()
await page.goto(url, { waitUntil: 'domcontentloaded' })

const times = [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2400, 2700, 3000, 3300, 3600, 4000, 4400, 4900]
const files = []
for (let i = 0; i < times.length; i++) {
  const target = times[i]
  const wait = target - (Date.now() - t0)
  if (wait > 0) await page.waitForTimeout(wait)
  const file = `${outDir}/f-${String(i).padStart(2, '0')}-${target}ms.png`
  await page.screenshot({ path: file, fullPage: false })
  files.push(file)
}

const finalPhase = await page.evaluate(() => ({
  phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
  loaderPresent: !!document.querySelector('[data-measure="loader"]'),
  canvasOp: getComputedStyle(document.querySelector('[data-measure="hero-canvas"]')).opacity,
  posterOp: getComputedStyle(document.querySelector('[data-measure="hero-poster-img"]').parentElement).opacity,
  overflow: document.documentElement.style.overflow,
}))

await browser.close()

execFileSync('magick', [
  'montage',
  '-label',
  '%t',
  ...files,
  '-tile',
  '4x4',
  '-geometry',
  '420x+4+4',
  '-background',
  '#111',
  '-fill',
  '#ff0',
  `${outDir}/sheet.png`,
])

console.log('Final state:', JSON.stringify(finalPhase))
console.log('Errors:', errors)
console.log(`Wrote ${outDir}/sheet.png`)
if (errors.length) process.exit(1)
