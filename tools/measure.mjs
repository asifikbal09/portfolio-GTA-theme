// Reusable layout measurement tool for live site and localhost.
// Usage:
//   node tools/measure.mjs <url> [options]
// Options:
//   --out=<dir>          output directory (default .measure/run)
//   --widths=<spec>      comma-separated WxH list (default all 7 target viewports)
//   --selectors=<json>   JSON map of { name: selector } to measure (defaults to auto live/local nav+hero map)
//   --strip-banner       remove live site's [data-banner="true"] promo strip before measuring
//   --shots              save screenshots for each viewport
//   --reduced-motion     emulate prefers-reduced-motion: reduce
//   --scroll-step=<px>   optional scroll sampling step (e.g. 50)
//   --scroll-max=<px>    max scrollY when --scroll-step is set (default 0 = top only)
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
  navLogoLink: 'nav._12q75i51 > a._12q75i5i',
  navLogoSvg: 'nav._12q75i51 > a._12q75i5i svg',
  navRight: 'nav._12q75i51 ._12q75i5y',
  navCtaWrap: 'nav._12q75i51 ._12q75i5z',
  navCtaBtn: 'nav._12q75i51 ._12q75i50',
  navMenuBtn: 'nav._12q75i51 button.g0abma3',
  navMenuBar1: 'nav._12q75i51 .g0abma8:first-of-type',
  navMenuBar2: 'nav._12q75i51 .g0abma8:last-of-type',
  bgFixed: '._1637kzg5',
  cursorGlow: '._1637kzg7',
  hero: '._191jtbm0',
  heroInner: '._191jtbm1',
  heroStack: '._191jtbm2',
  heroMobileTop: '._191jtbme',
  heroMobileTitle: '._191jtbme ._191jtbmw',
  heroMobileSub: '._191jtbme ._191jtbmx',
  heroPosterBox: '._191jtbm3',
  heroPosterImg: '._191jtbm3 picture:first-of-type img',
  heroLogoImg: '._191jtbm3 picture:nth-of-type(2) img',
  heroBottom: '._191jtbmh',
  heroDesktopBar: '._191jtbmh > ._7qil391f',
  heroDesktopTitle: '._191jtbmh > ._7qil391f ._191jtbmw',
  heroDesktopSub: '._191jtbmh > ._7qil391f ._191jtbmx',
  heroDesktopBtnLg: '._191jtbmh > ._7qil391f button._1092chnd',
  heroDesktopBtnSm: '._191jtbmh > ._7qil391f button._1092chnf',
  heroDesktopTags: '._191jtbmh > ._7qil391f ._191jtbms',
  heroMobileBar: '._191jtbmh > ._7qil394',
  heroMobileTags: '._191jtbmh > ._7qil394 ._191jtbms',
  heroMobileBtn: '._191jtbmh > ._7qil394 button._1092chne',
  heroChevron: '._191jtbm0 ._191jtbm13',
}

const LOCAL_SELECTORS = {
  nav: '[data-measure="nav"]',
  navLogoLink: '[data-measure="nav-logo-link"]',
  navLogoSvg: '[data-measure="nav-logo-svg"]',
  navRight: '[data-measure="nav-right"]',
  navCtaWrap: '[data-measure="nav-cta-wrap"]',
  navCtaBtn: '[data-measure="nav-cta-btn"]',
  navMenuBtn: '[data-measure="nav-menu-btn"]',
  navMenuBar1: '[data-measure="nav-menu-bar-1"]',
  navMenuBar2: '[data-measure="nav-menu-bar-2"]',
  bgFixed: '[data-measure="bg-fixed"]',
  cursorGlow: '[data-measure="cursor-glow"]',
  hero: '[data-measure="hero"]',
  heroInner: '[data-measure="hero-inner"]',
  heroStack: '[data-measure="hero-stack"]',
  heroMobileTop: '[data-measure="hero-mobile-top"]',
  heroMobileTitle: '[data-measure="hero-mobile-title"]',
  heroMobileSub: '[data-measure="hero-mobile-sub"]',
  heroPosterBox: '[data-measure="hero-poster-box"]',
  heroPosterImg: '[data-measure="hero-poster-img"]',
  heroLogoImg: '[data-measure="hero-logo-img"]',
  heroBottom: '[data-measure="hero-bottom"]',
  heroDesktopBar: '[data-measure="hero-desktop-bar"]',
  heroDesktopTitle: '[data-measure="hero-desktop-title"]',
  heroDesktopSub: '[data-measure="hero-desktop-sub"]',
  heroDesktopBtnLg: '[data-measure="hero-desktop-btn-lg"]',
  heroDesktopBtnSm: '[data-measure="hero-desktop-btn-sm"]',
  heroDesktopTags: '[data-measure="hero-desktop-tags"]',
  heroMobileBar: '[data-measure="hero-mobile-bar"]',
  heroMobileTags: '[data-measure="hero-mobile-tags"]',
  heroMobileBtn: '[data-measure="hero-mobile-btn"]',
  heroChevron: '[data-measure="hero-chevron"]',
  heroDisclaimer: '[data-measure="hero-disclaimer"]',
}

const args = process.argv.slice(2)
const url = args.find((a) => !a.startsWith('--')) || 'https://www.rockstargames.com/VI'
const opt = (name, def = null) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : def
}
const hasFlag = (name) => args.includes(`--${name}`)

const outDir = opt('out', '.measure/run')
const viewports = (opt('widths') ? opt('widths').split(',') : DEFAULT_VIEWPORTS).map((spec) => {
  const [w, h] = spec.split('x').map(Number)
  return { width: w, height: h || Math.round(w * 0.625) }
})
const stripBanner = hasFlag('strip-banner')
const takeShots = hasFlag('shots')
const reducedMotion = hasFlag('reduced-motion')
const scrollStep = Number(opt('scroll-step', '0'))
const scrollMax = Number(opt('scroll-max', '0'))
const customSelectors = opt('selectors') ? JSON.parse(opt('selectors')) : null

const isLive = url.includes('rockstargames.com')
const selectors = customSelectors || (isLive ? LIVE_SELECTORS : LOCAL_SELECTORS)

mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})

const results = { url, reducedMotion, stripBanner, viewports: {} }

for (const vp of viewports) {
  const key = `${vp.width}x${vp.height}`
  const context = await browser.newContext({
    viewport: vp,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => console.error(key, 'goto:', e.message))

  if (isLive) {
    // Wait until loader disappears or intro finishes (up to 15s)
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
      await page.waitForTimeout(100)
    }
  } else {
    await page.evaluate(() => document.fonts.ready)
    await page
      .waitForFunction(() => document.querySelector('[data-phase="done"]') !== null, { timeout: 12000 })
      .catch(() => {})
    await page.waitForTimeout(200)
  }

  const measureAtCurrentScroll = async () =>
    page.evaluate((selMap) => {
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
          tag: el.tagName.toLowerCase(),
          rect: { x: round(r.x), y: round(r.y), w: round(r.width), h: round(r.height) },
          display: s.display,
          visibility: s.visibility,
          opacity: s.opacity,
          position: s.position,
          zIndex: s.zIndex,
          color: s.color,
          backgroundColor: s.backgroundColor,
          backgroundImage: s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 160) : 'none',
          borderRadius: s.borderRadius,
          padding: s.padding,
          margin: s.margin,
          gap: s.gap,
          fontFamily: s.fontFamily,
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          lineHeight: s.lineHeight,
          letterSpacing: s.letterSpacing,
          textTransform: s.textTransform,
          textAlign: s.textAlign,
          textShadow: s.textShadow,
          aspectRatio: s.aspectRatio,
          objectFit: s.objectFit,
          natural: el.tagName === 'IMG' ? { w: el.naturalWidth, h: el.naturalHeight, src: el.currentSrc.split('/').pop()?.split('?')[0] } : undefined,
        }
      }
      // Extra info for live <picture> sources and chevron svg on first pass
      const pictures = [...document.querySelectorAll('._191jtbm3 picture')].map((p) => ({
        sources: [...p.querySelectorAll('source')].map((src) => ({
          media: src.getAttribute('media'),
          srcset: (src.getAttribute('srcset') || '').slice(0, 80),
        })),
        currentSrc: p.querySelector('img')?.currentSrc?.split('/').pop()?.split('?')[0],
      }))
      const chevronEl = document.querySelector('._191jtbm0 ._191jtbm13')
      const chevronSvg = chevronEl
        ? { viewBox: chevronEl.getAttribute('viewBox'), html: chevronEl.outerHTML.slice(0, 500) }
        : null
      return {
        scrollY: window.scrollY,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        bodyBg: getComputedStyle(document.body).backgroundColor,
        elements: out,
        pictures: pictures.length ? pictures : undefined,
        chevronSvg: chevronSvg || undefined,
      }
    }, selectors)

  const samples = []
  const maxY = scrollStep > 0 ? scrollMax : 0
  for (let y = 0; y <= maxY; y += scrollStep || 1) {
    if (y > 0) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await page.waitForTimeout(150)
    }
    samples.push(await measureAtCurrentScroll())
    if (scrollStep <= 0) break
  }

  if (takeShots) {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(100)
    await page.screenshot({ path: `${outDir}/${key}.png`, fullPage: false })
  }

  results.viewports[key] = samples.length === 1 ? samples[0] : samples
  console.log(`Measured ${key}: scrollWidth=${samples[0].scrollWidth}, nav.op=${samples[0].elements.nav?.opacity}, heroPoster=${JSON.stringify(samples[0].elements.heroPosterBox?.rect)}`)
  await context.close()
}

await browser.close()
const jsonFile = `${outDir}/measurements.json`
writeFileSync(jsonFile, JSON.stringify(results, null, 2))
console.log(`Wrote ${jsonFile}`)
