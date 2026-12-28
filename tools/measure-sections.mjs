// Reusable measurement tool for Hero scroll, Meet the Developer (Launch Trailer),
// and Services (Ultimate Edition) across all 7 viewports, plus optional scroll sampling.
// Usage:
//   node tools/measure-sections.mjs <url> [options]
// Options:
//   --out=<dir>           output directory (default .measure/sections-run)
//   --widths=<spec>       comma-separated WxH list (default all 7 target viewports)
//   --hifi                force hifi experience on live site via sessionStorage
//   --strip-banner        strip live site's [data-banner="true"] promo strip
//   --scroll-sample       sample scroll every 50px on 1440x900 (or first width) through Services
//   --shots               capture screenshots at key scroll positions on 1440x900 and 375x812
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const DEFAULT_VIEWPORTS = [
  '375x812',
  '667x375',
  '768x1024',
  '1024x768',
  '1440x900',
  '1920x1080',
  '2560x1440',
]

const LIVE_SELECTORS = {
  nav: 'nav._12q75i51',
  navCtaWrap: 'nav._12q75i51 ._12q75i5z',
  cursorGlow: '._1637kzg7',
  hero: '._191jtbm0',
  heroInner: '._191jtbm1',
  meetRoot: '._6sjiom1',
  meetScene: '._6sjiom2',
  meetSceneBgWrap: '._6sjiom5',
  meetSceneContent: '._6sjiom8',
  meetSceneText: '._6sjiom9',
  meetSceneEyebrow: '._6sjiomb',
  meetSceneTitle: '._6sjioma',
  meetScenePlay: '._6sjiomc',
  meetCardsWrap: '._158v410',
  meetFeaturedDesktop: '._158v410 > button._7qil39h',
  meetFeaturedMobile: '._158v410 > button._7qil393',
  meetProjectTrack: '._158v411',
  meetProjectCard1: '._158v413:nth-child(1) > button',
  meetProjectCard2: '._158v413:nth-child(2) > button',
  meetProjectCard3: '._158v413:nth-child(3) > button',
  meetProjectPlay1: '._158v413:nth-child(1) ._158v41e',
  meetProjectEyebrow1: '._158v413:nth-child(1) q',
  meetProjectTitle1: '._158v413:nth-child(1) h4',
  servicesRoot: '.gihvh72',
  servicesVideoWrap: '.gihvh75',
  servicesVideoBox: '.gihvh78',
  servicesBackdrop: '.gihvh7c',
  servicesCardsWrap: '.gihvh7f',
  servicesTallCard: '.gihvh7f > button:nth-of-type(1)',
  servicesTallContent: '.gihvh7f > button:nth-of-type(1) .s7pzuf19',
  servicesTallTitle: '.gihvh7f > button:nth-of-type(1) h4',
  servicesTallText: '.gihvh7f > button:nth-of-type(1) p',
  servicesTallCta: '.gihvh7f > button:nth-of-type(1) ._1092chn1',
  servicesWideCard: '.gihvh7f > button:nth-of-type(2)',
  servicesWideContent: '.gihvh7f > button:nth-of-type(2) .s7pzuf19',
  servicesWideEyebrow: '.gihvh7f > button:nth-of-type(2) q',
  servicesWideTitle: '.gihvh7f > button:nth-of-type(2) h4',
  servicesWideText: '.gihvh7f > button:nth-of-type(2) p',
  servicesWideCta: '.gihvh7f > button:nth-of-type(2) ._1092chn1',
}

const LOCAL_SELECTORS = {
  nav: '[data-measure="nav"]',
  navCtaWrap: '[data-measure="nav-cta-wrap"]',
  cursorGlow: '[data-measure="cursor-glow"]',
  hero: '[data-measure="hero"]',
  heroInner: '[data-measure="hero-inner"]',
  meetRoot: '[data-measure="meet-root"]',
  meetScene: '[data-measure="meet-scene"]',
  meetSceneBgWrap: '[data-measure="meet-scene-bg-wrap"]',
  meetSceneContent: '[data-measure="meet-scene-content"]',
  meetSceneText: '[data-measure="meet-scene-text"]',
  meetSceneEyebrow: '[data-measure="meet-scene-eyebrow"]',
  meetSceneTitle: '[data-measure="meet-scene-title"]',
  meetScenePlay: '[data-measure="meet-scene-play"]',
  meetCardsWrap: '[data-measure="meet-cards-wrap"]',
  meetFeaturedDesktop: '[data-measure="meet-featured-desktop"]',
  meetFeaturedMobile: '[data-measure="meet-featured-mobile"]',
  meetProjectTrack: '[data-measure="meet-project-track"]',
  meetProjectCard1: '[data-measure="meet-project-card-1"]',
  meetProjectCard2: '[data-measure="meet-project-card-2"]',
  meetProjectCard3: '[data-measure="meet-project-card-3"]',
  meetProjectPlay1: '[data-measure="meet-project-play-1"]',
  meetProjectEyebrow1: '[data-measure="meet-project-eyebrow-1"]',
  meetProjectTitle1: '[data-measure="meet-project-title-1"]',
  servicesRoot: '[data-measure="services-root"]',
  servicesVideoWrap: '[data-measure="services-video-wrap"]',
  servicesVideoBox: '[data-measure="services-video-box"]',
  servicesBackdrop: '[data-measure="services-backdrop"]',
  servicesCardsWrap: '[data-measure="services-cards-wrap"]',
  servicesTallCard: '[data-measure="services-tall-card"]',
  servicesTallContent: '[data-measure="services-tall-content"]',
  servicesTallTitle: '[data-measure="services-tall-title"]',
  servicesTallText: '[data-measure="services-tall-text"]',
  servicesTallCta: '[data-measure="services-tall-cta"]',
  servicesWideCard: '[data-measure="services-wide-card"]',
  servicesWideContent: '[data-measure="services-wide-content"]',
  servicesWideEyebrow: '[data-measure="services-wide-eyebrow"]',
  servicesWideTitle: '[data-measure="services-wide-title"]',
  servicesWideText: '[data-measure="services-wide-text"]',
  servicesWideCta: '[data-measure="services-wide-cta"]',
}

const args = process.argv.slice(2)
const url = args.find((a) => !a.startsWith('--')) || 'https://www.rockstargames.com/VI'
const opt = (name, def = null) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : def
}
const hasFlag = (name) => args.includes(`--${name}`)

const outDir = opt('out', '.measure/sections-run')
const viewports = (opt('widths') ? opt('widths').split(',') : DEFAULT_VIEWPORTS).map((spec) => {
  const [w, h] = spec.split('x').map(Number)
  return { width: w, height: h || Math.round(w * 0.625) }
})
const forceHifi = hasFlag('hifi')
const stripBanner = hasFlag('strip-banner')
const scrollSample = hasFlag('scroll-sample')
const takeShots = hasFlag('shots')

const isLive = url.includes('rockstargames.com')
const selectors = isLive ? LIVE_SELECTORS : LOCAL_SELECTORS

mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})

const results = { url, forceHifi, stripBanner, viewports: {}, scrollSamples: null }

for (const vp of viewports) {
  const key = `${vp.width}x${vp.height}`
  const context = await browser.newContext({
    viewport: vp,
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })
  if (isLive && forceHifi) {
    await context.addInitScript(() => {
      try {
        sessionStorage.setItem(btoa('user-experience'), JSON.stringify('hifi'))
      } catch {}
    })
  }
  const page = await context.newPage()
  await page.goto(url, { waitUntil: isLive ? 'networkidle' : 'load', timeout: 90000 }).catch((e) => console.error(key, 'goto:', e.message))

  if (isLive) {
    await page
      .waitForFunction(
        () => {
          const loader = document.querySelector('._2qmne33')
          const nav = document.querySelector('nav._12q75i51')
          const navOp = nav ? parseFloat(getComputedStyle(nav).opacity) : 0
          return (!loader || getComputedStyle(loader).opacity === '0') && navOp > 0.5
        },
        { timeout: 15000 },
      )
      .catch(() => {})
    await page.waitForTimeout(500)
    if (stripBanner) {
      await page.evaluate(() => {
        document.querySelectorAll('[data-banner="true"], ._1bkvte7').forEach((el) => el.remove())
        const nav = document.querySelector('nav._12q75i51')
        if (nav) nav.style.setProperty('--_1qwkqln1', '0px')
      })
      await page.waitForTimeout(150)
    }
  } else {
    await page.evaluate(() => document.fonts.ready)
    await page
      .waitForFunction(() => document.querySelector('[data-phase="done"]') !== null, { timeout: 12000 })
      .catch(() => {})
    await page.waitForTimeout(300)
  }

  // Measure static geometry + computed styles at scrollY=0 (doc-relative y = rect.y + scrollY)
  const snapshot = await page.evaluate((selMap) => {
    const round = (n) => Math.round(n * 100) / 100
    const out = {}
    for (const [name, sel] of Object.entries(selMap)) {
      const el = document.querySelector(sel)
      if (!el) {
        out[name] = null
        continue
      }
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      out[name] = {
        cls: typeof el.className === 'string' ? el.className : '',
        rect: { x: round(r.x), y: round(r.y + window.scrollY), w: round(r.width), h: round(r.height) },
        display: s.display,
        opacity: s.opacity,
        position: s.position,
        zIndex: s.zIndex,
        color: s.color,
        backgroundColor: s.backgroundColor,
        backgroundImage: s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 140) : 'none',
        borderRadius: s.borderRadius,
        padding: s.padding,
        gap: s.gap,
        rowGap: s.rowGap,
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        textTransform: s.textTransform,
        textAlign: s.textAlign,
        aspectRatio: s.aspectRatio,
        gridTemplateRows: s.gridTemplateRows !== 'none' ? s.gridTemplateRows : undefined,
      }
    }
    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      elements: out,
    }
  }, selectors)

  results.viewports[key] = snapshot
  console.log(
    `${key}: scrollW=${snapshot.scrollWidth}, meetRoot=${JSON.stringify(snapshot.elements.meetRoot?.rect)}, servicesRoot=${JSON.stringify(snapshot.elements.servicesRoot?.rect)}`,
  )

  if (scrollSample && (key === '1440x900' || viewports.length === 1)) {
    const maxY = Math.min(
      snapshot.scrollHeight - vp.height,
      Math.round((snapshot.elements.servicesRoot?.rect.y || 3000) + (snapshot.elements.servicesRoot?.rect.h || 2000)),
    )
    const samples = []
    for (let y = 0; y <= maxY; y += 50) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await page.waitForTimeout(30)
      const s = await page.evaluate((selMap) => {
        const round = (n) => Math.round(n * 1000) / 1000
        const pick = (k) => {
          const el = document.querySelector(selMap[k])
          if (!el) return null
          const r = el.getBoundingClientRect()
          const cs = getComputedStyle(el)
          return {
            y: Math.round(r.y),
            h: Math.round(r.height),
            op: round(parseFloat(cs.opacity)),
            tr: cs.transform !== 'none' ? cs.transform : '',
            flt: cs.filter !== 'none' ? cs.filter : '',
          }
        }
        return {
          scrollY: Math.round(window.scrollY),
          navCta: pick('navCtaWrap'),
          cursorGlow: pick('cursorGlow'),
          hero: pick('hero'),
          meetScene: pick('meetScene'),
          meetSceneBg: pick('meetSceneBgWrap'),
          meetSceneText: pick('meetSceneText'),
          meetScenePlay: pick('meetScenePlay'),
          meetCards: pick('meetCardsWrap'),
          servicesVideo: pick('servicesVideoWrap'),
          servicesCards: pick('servicesCardsWrap'),
        }
      }, selectors)
      samples.push(s)
    }
    results.scrollSamples = { viewport: key, step: 50, count: samples.length, samples }
    console.log(`Sampled ${samples.length} scroll positions on ${key} (0..${maxY}px)`)
  }

  if (takeShots && (key === '1440x900' || key === '375x812')) {
    const targets = [
      ['01-hero-mid', Math.round(vp.height * 0.45)],
      ['02-meet-scene', Math.round((snapshot.elements.meetRoot?.rect.y || vp.height) + vp.height * 0.6)],
      ['03-meet-cards', Math.round(snapshot.elements.meetCardsWrap?.rect.y || vp.height * 2)],
      ['04-services-video', Math.round((snapshot.elements.servicesRoot?.rect.y || vp.height * 3) + vp.height * 0.4)],
      ['05-services-cards', Math.round(snapshot.elements.servicesCardsWrap?.rect.y || vp.height * 4)],
    ]
    for (const [label, y] of targets) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await page.waitForTimeout(250)
      await page.screenshot({ path: `${outDir}/${key}-${label}.png` })
    }
  }

  await context.close()
}

await browser.close()
const jsonFile = `${outDir}/measurements.json`
writeFileSync(jsonFile, JSON.stringify(results, null, 2))
console.log(`Wrote ${jsonFile}`)
