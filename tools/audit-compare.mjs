// Full-page comparison of live rockstargames.com/VI vs local portfolio at desktop (1440x900)
// and phone (375x812). Samples theme/cursor-glow shifts, section geometry, scroll handoffs,
// and saves side-by-side screenshots into .measure/audit/.
// Usage: node tools/audit-compare.mjs [localUrl]
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const localUrl = process.argv[2] || 'http://localhost:4173'
const liveUrl = 'https://www.rockstargames.com/VI'
const outDir = path.resolve('.measure/audit')
fs.mkdirSync(outDir, { recursive: true })

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, hasTouch: false, isMobile: false },
  { name: 'phone', width: 375, height: 812, hasTouch: true, isMobile: true },
]

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})

async function waitReady(page, isLive) {
  if (isLive) {
    await page.waitForTimeout(5500)
    // Dismiss cookie banner if present so screenshots & layout match cleanly
    await page.evaluate(() => {
      const btn = document.querySelector('#onetrust-accept-btn-handler, button[aria-label*="Accept"]')
      if (btn) btn.click()
      const banner = document.querySelector('[data-banner="true"]')
      if (banner) banner.style.display = 'none'
    })
    await page.waitForTimeout(500)
  } else {
    await page.waitForFunction(() => document.querySelector('[data-phase="done"]') !== null, { timeout: 15000 })
    await page.waitForTimeout(400)
  }
}

async function inspectSite(name, url, vp, isLive) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.hasTouch,
    isMobile: vp.isMobile,
  })
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await waitReady(page, isLive)

  // Move pointer to center so cursor glow is visible on desktop
  if (!vp.hasTouch) {
    await page.mouse.move(vp.width * 0.5, vp.height * 0.5)
    await page.waitForTimeout(500)
  }

  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight)

  // Collect section anchors
  const sections = await page.evaluate((live) => {
    const pick = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      return {
        y: Math.round(r.top + window.scrollY),
        h: Math.round(r.height),
        w: Math.round(r.width),
        marginTop: cs.marginTop,
        marginBottom: cs.marginBottom,
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
      }
    }
    if (live) {
      const featureCards = [...document.querySelectorAll('a.s7pzufd')]
      return {
        hero: pick('._191jtbm0'),
        meetRoot: pick('._6sjiom1'),
        meetScene: pick('._6sjiom2'),
        meetCards: pick('._6sjiomd'),
        servicesRoot: pick('.gihvh72'),
        servicesCards: pick('.gihvh7f'),
        cityRoot: pick('.n5j5p63'),
        cityContent: pick('.n5j5p6a'),
        highlightsCount: featureCards.length,
        highlightsFirst: featureCards[0]
          ? { y: Math.round(featureCards[0].getBoundingClientRect().top + window.scrollY), h: Math.round(featureCards[0].getBoundingClientRect().height) }
          : null,
        clients: pick('._82fiuk0'),
        blog: pick('._10vlklc0'),
        footer: pick('.jjnta20'),
      }
    }
    return {
      hero: pick('[data-measure="hero"]'),
      meetRoot: pick('[data-measure="meet-root"]'),
      meetScene: pick('[data-measure="meet-scene"]'),
      meetCards: pick('[data-measure="meet-cards-wrap"]'),
      servicesRoot: pick('[data-measure="services-root"]'),
      servicesCards: pick('[data-measure="services-cards-wrap"]'),
      cityRoot: pick('[data-measure="city-root"]'),
      cityContent: pick('[data-measure="city-content"]'),
      highlights: pick('[data-measure="highlights-root"]'),
      clients: pick('[data-measure="clients-root"]'),
      blog: pick('[data-measure="blog-root"]'),
      footer: pick('[data-measure="footer-root"]'),
    }
  }, isLive)

  // Sample theme / cursor glow / nav CTA at key stops + take screenshots
  const stops = [
    { key: '01-hero', y: 0 },
    { key: '02-meet-scene', y: (sections.meetRoot?.y ?? 900) + Math.round(vp.height * 0.65) },
    { key: '03-meet-cards', y: sections.meetCards?.y ?? 2500 },
    { key: '04-services-scene', y: (sections.servicesRoot?.y ?? 3800) + Math.round(vp.height * 0.5) },
    { key: '05-services-cards', y: sections.servicesCards?.y ?? 4800 },
    { key: '06-city-video', y: (sections.cityRoot?.y ?? 5800) + Math.round(vp.height * 0.8) },
    { key: '07-city-bio', y: (sections.cityContent?.y ?? 7500) - Math.round(vp.height * 0.25) },
    { key: '08-highlights', y: (sections.highlights?.y ?? sections.highlightsFirst?.y ?? 9000) - 60 },
    { key: '09-clients', y: (sections.clients?.y ?? 11000) - 40 },
    { key: '10-blog', y: (sections.blog?.y ?? 12000) - 40 },
    { key: '11-footer', y: Math.max(0, totalHeight - vp.height) },
  ]

  const cdp = await ctx.newCDPSession(page)
  const samples = []
  for (const s of stops) {
    const scrollY = Math.max(0, Math.min(totalHeight - vp.height, s.y))
    await page.evaluate((top) => window.scrollTo(0, top), scrollY)
    await page.waitForTimeout(450)
    if (!vp.hasTouch) {
      await page.mouse.move(vp.width * 0.5, vp.height * 0.45)
      await page.waitForTimeout(150)
    }

    const state = await page.evaluate((live) => {
      const bg = document.querySelector(live ? '._1637kzg5' : '.page-backdrop')
      const glow = document.querySelector(live ? '._1637kzg7' : '.cursor-glow')
      const bgCs = bg ? getComputedStyle(bg) : null
      const glowCs = glow ? getComputedStyle(glow) : null
      return {
        scrollY: Math.round(window.scrollY),
        bodyBg: getComputedStyle(document.body).backgroundColor,
        bgColor: bgCs?.backgroundImage !== 'none' ? bgCs?.backgroundImage : bgCs?.backgroundColor,
        glowOpacity: glowCs?.opacity,
        glowDisplay: glowCs?.display,
        glowColor: live ? glowCs?.getPropertyValue('--_1637kzg3')?.trim() : glowCs?.getPropertyValue('--bg-glow')?.trim(),
        glowBg: glowCs?.backgroundImage,
      }
    }, isLive)

    const shotPath = path.join(outDir, `${vp.name}-${s.key}-${name}.png`)
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(shotPath, Buffer.from(data, 'base64'))
    samples.push({ key: s.key, ...state })
  }

  await ctx.close()
  return { totalHeight, sections, samples }
}

const report = {}
for (const vp of VIEWPORTS) {
  console.log(`\n=== Auditing ${vp.name} (${vp.width}x${vp.height}) ===`)
  const live = await inspectSite('live', liveUrl, vp, true)
  const local = await inspectSite('local', localUrl, vp, false)
  report[vp.name] = { live, local }
  console.log(`${vp.name} totalHeight: live=${live.totalHeight} local=${local.totalHeight}`)
  console.log(`${vp.name} sections live:`, JSON.stringify(live.sections))
  console.log(`${vp.name} sections local:`, JSON.stringify(local.sections))
  console.log(`\n${vp.name} glow & bg per stop:`)
  for (let i = 0; i < live.samples.length; i++) {
    const a = live.samples[i]
    const b = local.samples[i]
    console.log(
      `  ${a.key}: LIVE[bg=${a.bgColor?.slice(0, 42)} glow=${a.glowColor} op=${a.glowOpacity}] | LOCAL[bg=${b.bgColor?.slice(0, 42)} glow=${b.glowColor} op=${b.glowOpacity}]`,
    )
  }
}

fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2))
await browser.close()
