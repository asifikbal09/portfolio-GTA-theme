// Verify Services & City (Dhaka, Bangladesh.) scroll-scrubbed videos load the right
// Cloudinary rendition (16:9 desktop, 9:16 portrait mobile) and advance currentTime smoothly with scroll.
// Usage: node tools/check-video-scrub.mjs <url>
import { chromium } from 'playwright-core'

const url = process.argv[2] || 'http://localhost:4173'

const TARGETS = [
  {
    name: 'services',
    videoSel: '.services-video-el',
    rootSel: '[data-measure="services-root"]',
    endSel: '[data-measure="services-cards-wrap"]',
    startOffsetVh: -0.4,
  },
  {
    name: 'city',
    videoSel: '.city-video-el',
    rootSel: '[data-measure="city-root"]',
    endSel: '[data-measure="city-content"]',
    startOffsetVh: 0,
  },
]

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

  for (const target of TARGETS) {
    await page
      .waitForFunction(
        (sel) => {
          const v = document.querySelector(sel)
          return v && v.readyState >= 2 && Number.isFinite(v.duration) && v.duration > 0
        },
        target.videoSel,
        { timeout: 25000 },
      )
      .catch(() => {})

    const meta = await page.evaluate((t) => {
      const v = document.querySelector(t.videoSel)
      const root = document.querySelector(t.rootSel)
      const endEl = document.querySelector(t.endSel)
      return {
        src: v?.currentSrc || v?.src || '',
        poster: v?.poster || '',
        readyState: v?.readyState,
        duration: v?.duration ? Math.round(v.duration * 1000) / 1000 : null,
        videoWidth: v?.videoWidth,
        videoHeight: v?.videoHeight,
        startY: Math.round((root?.getBoundingClientRect().y || 0) + window.scrollY + window.innerHeight * t.startOffsetVh),
        endY: Math.round((endEl?.getBoundingClientRect().y || 0) + window.scrollY),
      }
    }, target)

    const samples = []
    for (const frac of [0, 0.25, 0.5, 0.75, 1.0]) {
      const y = Math.round(meta.startY + (meta.endY - meta.startY) * frac)
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await page.waitForTimeout(250)
      const cur = await page.evaluate((sel) => {
        const v = document.querySelector(sel)
        return v ? Math.round(v.currentTime * 1000) / 1000 : null
      }, target.videoSel)
      samples.push({ frac, y, currentTime: cur })
    }

    console.log(`\n=== ${target.name} :: ${vp.name} (${vp.width}x${vp.height}) ===`)
    console.log('meta:', JSON.stringify(meta))
    console.log('scrub:', samples.map((s) => `${s.frac}->${s.currentTime}s`).join(' | '))
  }
  await ctx.close()
}

await browser.close()
