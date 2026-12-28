// Reusable keyboard-focus, reduced-motion, and image-health verifier.
// Usage: node tools/check-a11y.mjs <url> [width=1440] [height=900]
import { chromium } from 'playwright-core'

const [url = 'http://localhost:5179/', wArg = '1440', hArg = '900'] = process.argv.slice(2)
const width = Number(wArg)
const height = Number(hArg)

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})

const runPass = async (reducedMotion) => {
  const ctx = await browser.newContext({
    viewport: { width, height },
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console.error: ${m.text()}`)
  })

  await page.goto(url, { waitUntil: 'load', timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.querySelector('[data-phase="done"]') !== null, { timeout: 12000 })
  await page.waitForTimeout(400)
  await page.bringToFront()

  const imgs = await page.evaluate(() =>
    [...document.querySelectorAll('img')].map((img) => ({
      src: img.currentSrc.split('/').pop(),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    })),
  )

  const focusOrder = []
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab')
    const active = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const s = getComputedStyle(el)
      return {
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || '').trim(),
        outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`,
        opacity: s.opacity,
        transitionDuration: s.transitionDuration,
        visibleOutline:
          parseFloat(s.outlineWidth) > 0 &&
          s.outlineStyle !== 'none' &&
          s.outlineColor !== 'rgba(0, 0, 0, 0)' &&
          s.outlineColor !== 'transparent',
      }
    })
    if (!active) break
    if (focusOrder.some((f) => f.text === active.text && f.tag === active.tag)) break
    focusOrder.push(active)
  }

  await ctx.close()
  return { reducedMotion, errors, imgs, focusOrder }
}

const normal = await runPass(false)
const reduced = await runPass(true)
await browser.close()

console.log(JSON.stringify({ viewport: `${width}x${height}`, normal, reduced }, null, 2))
const bad =
  normal.errors.length ||
  reduced.errors.length ||
  normal.imgs.some((i) => !i.complete || !i.naturalWidth) ||
  normal.focusOrder.some((f) => !f.visibleOutline) ||
  reduced.focusOrder.some((f) => !f.visibleOutline)
if (bad) process.exit(1)
