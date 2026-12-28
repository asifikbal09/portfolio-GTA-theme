// Verify Services scroll-scrubbed video loads the right Cloudinary rendition
// (16:9 desktop, 9:16 portrait mobile) and advances currentTime smoothly with scroll.
// Usage: node tools/check-video-scrub.mjs <url>
import { chromium } from 'playwright-core'

const url = process.argv[2] || 'http://localhost:4173'

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})

for (const vp of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile-portrait', width: 375, height: 812 },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'load', timeout: 60000 })
  await page.waitForFunction(() => document.querySelector('[data-phase="done"]') !== null, { timeout: 12000 })

  // Wait for video metadata + first frame
  await page
    .waitForFunction(
      () => {
        const v = document.querySelector('.services-video-el')
        return v && v.readyState >= 2 && Number.isFinite(v.duration) && v.duration > 0
      },
      { timeout: 20000 },
    )
    .catch(() => {})

  const meta = await page.evaluate(() => {
    const v = document.querySelector('.services-video-el')
    const root = document.querySelector('[data-measure="services-root"]')
    const cards = document.querySelector('[data-measure="services-cards-wrap"]')
    return {
      src: v?.currentSrc || v?.src || '',
      poster: v?.poster || '',
      readyState: v?.readyState,
      duration: v?.duration,
      videoWidth: v?.videoWidth,
      videoHeight: v?.videoHeight,
      startY: Math.round((root?.getBoundingClientRect().y || 0) + window.scrollY - window.innerHeight * 0.25),
      endY: Math.round((cards?.getBoundingClientRect().y || 0) + window.scrollY),
    }
  })

  const samples = []
  for (const frac of [0, 0.25, 0.5, 0.75, 1.0]) {
    const y = Math.round(meta.startY + (meta.endY - meta.startY) * frac)
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(220)
    const t = await page.evaluate(() => {
      const v = document.querySelector('.services-video-el')
      return v ? Math.round(v.currentTime * 1000) / 1000 : null
    })
    samples.push({ frac, y, currentTime: t })
  }

  console.log(`\n=== ${vp.name} (${vp.width}x${vp.height}) ===`)
  console.log('meta:', JSON.stringify(meta, null, 2))
  console.log('scrub samples:', samples)
  await ctx.close()
}

await browser.close()
