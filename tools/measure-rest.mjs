// Reusable measurement tool for Vice City (Dhaka, Bangladesh), Highlights (4 wide cards),
// Clients (Shop), Blog (Featured News), and Footer across all 7 viewports.
// Usage:
//   node tools/measure-rest.mjs <url> [options]
// Options:
//   --out=<dir>           output directory (default .measure/rest-run)
//   --widths=<spec>       comma-separated WxH list (default all 7 target viewports)
//   --strip-banner        strip live site's [data-banner="true"] promo strip
//   --shots               capture screenshots of each section on 1440x900 and 375x812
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
  cityRoot: '.n5j5p63',
  cityVideoWrap: '.n5j5p66',
  cityContent: '.n5j5p6a',
  cityTitle: '.n5j5p6d',
  cityBio: '.n5j5p6e',
  highlightsRoot: '._15id12y0',
  highlightsGrid: '._15id12y1',
  highlight1: '._15id12y1 > :nth-child(1)',
  highlight1Eyebrow: '._15id12y1 > :nth-child(1) q',
  highlight1Title: '._15id12y1 > :nth-child(1) h4',
  highlight1Text: '._15id12y1 > :nth-child(1) p',
  highlight1Cta: '._15id12y1 > :nth-child(1) ._1092chn1',
  highlight2: '._15id12y1 > :nth-child(2)',
  highlight2Cta: '._15id12y1 > :nth-child(2) ._1092chn1',
  highlight3: '._15id12y1 > :nth-child(3)',
  highlight3Cta: '._15id12y1 > :nth-child(3) ._1092chn1',
  highlight4: '._15id12y1 > :nth-child(4)',
  highlight4Cta: '._15id12y1 > :nth-child(4) ._1092chn1',
  clientsRoot: '._82fiuk0',
  clientsHeader: '._82fiuk3',
  clientsHeading: '._82fiuk4',
  clientsViewAll: '._82fiuk3 > a._1092chn1',
  clientsViewAllMobile: '._82fiuk3 > a._1o5pgyx1',
  clientsTrack: '._82fiuk8',
  clientsCard1: '._82fiuk9 > :nth-child(1)',
  clientsCard1Eyebrow: '._82fiuk9 > :nth-child(1) q',
  clientsCard1Title: '._82fiuk9 > :nth-child(1) h4',
  clientsCard1Cta: '._82fiuk9 > :nth-child(1) ._1092chn1',
  clientsCard2: '._82fiuk9 > :nth-child(2)',
  blogRoot: '._10vlklc0',
  blogHeader: '._10vlklc1',
  blogHeading: '._10vlklc2',
  blogViewAll: '._10vlklc1 > a:last-of-type',
  blogTrack: '._10vlklc3',
  blogCard1: '._10vlklc6 > :nth-child(1)',
  blogCard1ImgWrap: '._10vlklc6 > :nth-child(1) ._1af9x9y1',
  blogCard1Body: '._10vlklc6 > :nth-child(1) ._1af9x9y3',
  blogCard1Title: '._10vlklc6 > :nth-child(1) h4',
  blogCard1Date: '._10vlklc6 > :nth-child(1) p',
  blogCard2: '._10vlklc6 > :nth-child(2)',
  blogCard3: '._10vlklc6 > :nth-child(3)',
  footerRoot: '.jjnta20',
  footerWrap: '.jjnta25',
  footerLogo: '.jjnta2g',
  footerEl: '.jjnta2j',
  footerPillWrap: '._42pd8s2',
  footerPill: '._18g0m2t0',
  footerPillTitle: '._18g0m2t1',
  footerPillText: '._18g0m2t2',
  footerNav: '.jjnta2w',
  footerSocials: '.jjnta2x',
  footerSocial1: '.jjnta2x > :nth-child(1)',
  footerLinks: '.jjnta2z',
  footerLink1: '.jjnta2z > :nth-child(1)',
  footerBadge: '.vne2sz0',
  footerBadgeIcon: '.vne2sz5',
  footerBadgeText: '.vne2sz7',
}

const LOCAL_SELECTORS = {
  cityRoot: '[data-measure="city-root"]',
  cityVideoWrap: '[data-measure="city-video-wrap"]',
  cityContent: '[data-measure="city-content"]',
  cityTitle: '[data-measure="city-title"]',
  cityBio: '[data-measure="city-bio"]',
  highlightsRoot: '[data-measure="highlights-root"]',
  highlightsGrid: '[data-measure="highlights-grid"]',
  highlight1: '[data-measure="highlight-1"]',
  highlight1Eyebrow: '[data-measure="highlight-1-eyebrow"]',
  highlight1Title: '[data-measure="highlight-1-title"]',
  highlight1Text: '[data-measure="highlight-1-text"]',
  highlight1Cta: '[data-measure="highlight-1-cta"]',
  highlight2: '[data-measure="highlight-2"]',
  highlight2Cta: '[data-measure="highlight-2-cta"]',
  highlight3: '[data-measure="highlight-3"]',
  highlight3Cta: '[data-measure="highlight-3-cta"]',
  highlight4: '[data-measure="highlight-4"]',
  highlight4Cta: '[data-measure="highlight-4-cta"]',
  clientsRoot: '[data-measure="clients-root"]',
  clientsHeader: '[data-measure="clients-header"]',
  clientsHeading: '[data-measure="clients-heading"]',
  clientsViewAll: '[data-measure="clients-view-all"]',
  clientsViewAllMobile: '[data-measure="clients-view-all-mobile"]',
  clientsTrack: '[data-measure="clients-track"]',
  clientsCard1: '[data-measure="clients-card-1"]',
  clientsCard1Eyebrow: '[data-measure="clients-card-1-eyebrow"]',
  clientsCard1Title: '[data-measure="clients-card-1-title"]',
  clientsCard1Cta: '[data-measure="clients-card-1-cta"]',
  clientsCard2: '[data-measure="clients-card-2"]',
  blogRoot: '[data-measure="blog-root"]',
  blogHeader: '[data-measure="blog-header"]',
  blogHeading: '[data-measure="blog-heading"]',
  blogViewAll: '[data-measure="blog-view-all"]',
  blogTrack: '[data-measure="blog-track"]',
  blogCard1: '[data-measure="blog-card-1"]',
  blogCard1ImgWrap: '[data-measure="blog-card-1-img-wrap"]',
  blogCard1Body: '[data-measure="blog-card-1-body"]',
  blogCard1Title: '[data-measure="blog-card-1-title"]',
  blogCard1Date: '[data-measure="blog-card-1-date"]',
  blogCard2: '[data-measure="blog-card-2"]',
  blogCard3: '[data-measure="blog-card-3"]',
  footerRoot: '[data-measure="footer-root"]',
  footerWrap: '[data-measure="footer-wrap"]',
  footerLogo: '[data-measure="footer-logo"]',
  footerEl: '[data-measure="footer-el"]',
  footerPillWrap: '[data-measure="footer-pill-wrap"]',
  footerPill: '[data-measure="footer-pill"]',
  footerPillTitle: '[data-measure="footer-pill-title"]',
  footerPillText: '[data-measure="footer-pill-text"]',
  footerNav: '[data-measure="footer-nav"]',
  footerSocials: '[data-measure="footer-socials"]',
  footerSocial1: '[data-measure="footer-social-1"]',
  footerLinks: '[data-measure="footer-links"]',
  footerLink1: '[data-measure="footer-link-1"]',
  footerBadge: '[data-measure="footer-badge"]',
  footerBadgeIcon: '[data-measure="footer-badge-icon"]',
  footerBadgeText: '[data-measure="footer-badge-text"]',
}

const args = process.argv.slice(2)
const url = args.find((a) => !a.startsWith('--')) || 'https://www.rockstargames.com/VI'
const opt = (name, def = null) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : def
}
const hasFlag = (name) => args.includes(`--${name}`)

const outDir = opt('out', '.measure/rest-run')
const viewports = (opt('widths') ? opt('widths').split(',') : DEFAULT_VIEWPORTS).map((spec) => {
  const [w, h] = spec.split('x').map(Number)
  return { width: w, height: h || Math.round(w * 0.625) }
})
const stripBanner = hasFlag('strip-banner')
const shots = hasFlag('shots')
const isLive = url.includes('rockstargames.com')
const selectors = isLive ? LIVE_SELECTORS : LOCAL_SELECTORS

mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})

const summary = {}

for (const vp of viewports) {
  const label = `${vp.width}x${vp.height}`
  const context = await browser.newContext({
    viewport: vp,
    userAgent:
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {})
  await page
    .waitForFunction(
      (live) => {
        if (live) {
          const loader = document.querySelector('._2qmne33')
          const nav = document.querySelector('nav._12q75i51')
          return (!loader || getComputedStyle(loader).opacity === '0') && nav && parseFloat(getComputedStyle(nav).opacity) > 0.5
        }
        const loader = document.querySelector('[data-measure="loader"]')
        const nav = document.querySelector('[data-measure="nav"]')
        return !loader && nav && parseFloat(getComputedStyle(nav).opacity) > 0.5
      },
      isLive,
      { timeout: 15000 },
    )
    .catch(() => {})
  await page.waitForTimeout(400)

  if (isLive && stripBanner) {
    await page.evaluate(() => {
      document.querySelectorAll('[data-banner="true"], ._1bkvte7').forEach((el) => el.remove())
      const nav = document.querySelector('nav._12q75i51')
      if (nav) nav.style.setProperty('--_1qwkqln1', '0px')
    })
    await page.waitForTimeout(150)
  }

  const data = await page.evaluate((sels) => {
    const out = {
      viewport: { w: window.innerWidth, h: window.innerHeight },
      scrollHeight: document.documentElement.scrollHeight,
      elements: {},
    }
    for (const [key, sel] of Object.entries(sels)) {
      const el = document.querySelector(sel)
      if (!el) {
        out.elements[key] = null
        continue
      }
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      out.elements[key] = {
        x: Math.round(r.x * 10) / 10,
        y: Math.round((r.y + window.scrollY) * 10) / 10,
        w: Math.round(r.width * 10) / 10,
        h: Math.round(r.height * 10) / 10,
        display: s.display,
        position: s.position,
        opacity: s.opacity,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        color: s.color,
        bg: s.backgroundColor,
        borderRadius: s.borderRadius,
        padding: s.padding,
        gap: s.gap,
        rowGap: s.rowGap,
      }
    }
    return out
  }, selectors)

  writeFileSync(`${outDir}/${label}.json`, JSON.stringify(data, null, 2))
  summary[label] = {
    scrollHeight: data.scrollHeight,
    cityTitle: data.elements.cityTitle?.fontSize,
    highlight1: data.elements.highlight1 ? `${data.elements.highlight1.w}x${data.elements.highlight1.h}` : 'null',
    clientsCard1: data.elements.clientsCard1 ? `${data.elements.clientsCard1.w}x${data.elements.clientsCard1.h}` : 'null',
    blogCard1: data.elements.blogCard1 ? `${data.elements.blogCard1.w}x${data.elements.blogCard1.h}` : 'null',
    footerWrap: data.elements.footerWrap ? `${data.elements.footerWrap.w}x${data.elements.footerWrap.h}` : 'null',
  }

  if (shots && (label === '1440x900' || label === '375x812')) {
    const targets = [
      ['city', selectors.cityContent],
      ['highlights', selectors.highlight1],
      ['clients', selectors.clientsRoot],
      ['blog', selectors.blogRoot],
      ['footer', selectors.footerRoot],
    ]
    for (const [name, sel] of targets) {
      const y = await page.evaluate((s) => {
        const el = document.querySelector(s)
        if (!el) return null
        return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - 120))
      }, sel)
      if (y != null) {
        await page.evaluate((top) => window.scrollTo(0, top), y)
        await page.waitForTimeout(250)
        await page.screenshot({ path: `${outDir}/shot-${label}-${name}.png` })
      }
    }
  }

  console.log(`${label}:`, JSON.stringify(summary[label]))
  await context.close()
}

writeFileSync(`${outDir}/summary.json`, JSON.stringify(summary, null, 2))
await browser.close()
