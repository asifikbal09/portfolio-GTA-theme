// Reusable DOM, screenshot, and stylesheet inspector.
// Usage: node tools/inspect-dom.mjs <url> [width=1440] [height=900] [outPrefix=live] [scrollY=0]
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [url = 'https://www.rockstargames.com/VI', wArg = '1440', hArg = '900', outPrefix = 'live', scrollArg = '0'] =
  process.argv.slice(2)
const width = Number(wArg)
const height = Number(hArg)
const scrollY = Number(scrollArg)

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})
const page = await browser.newPage({
  viewport: { width, height },
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
})

// Block nothing, let it load cleanly
await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => console.error('goto:', e.message))
// Wait for intro animation / loader to finish
await page.waitForTimeout(8000)

if (scrollY > 0) {
  await page.evaluate((y) => window.scrollTo(0, y), scrollY)
  await page.waitForTimeout(800)
}

mkdirSync('.measure/inspect', { recursive: true })
const pngPath = `.measure/inspect/${outPrefix}-${width}x${height}-y${scrollY}.png`
await page.screenshot({ path: pngPath, fullPage: false })

const info = await page.evaluate(() => {
  const rectOf = (el) => {
    const r = el.getBoundingClientRect()
    return {
      x: Math.round(r.x * 100) / 100,
      y: Math.round(r.y * 100) / 100,
      w: Math.round(r.width * 100) / 100,
      h: Math.round(r.height * 100) / 100,
    }
  }
  const interestingStyles = (el) => {
    const s = getComputedStyle(el)
    return {
      position: s.position,
      display: s.display,
      flexDirection: s.flexDirection,
      alignItems: s.alignItems,
      justifyContent: s.justifyContent,
      gap: s.gap,
      gridTemplateColumns: s.gridTemplateColumns,
      padding: s.padding,
      margin: s.margin,
      width: s.width,
      height: s.height,
      maxWidth: s.maxWidth,
      minHeight: s.minHeight,
      top: s.top,
      right: s.right,
      bottom: s.bottom,
      left: s.left,
      inset: s.inset,
      zIndex: s.zIndex,
      opacity: s.opacity,
      visibility: s.visibility,
      transform: s.transform,
      backgroundColor: s.backgroundColor,
      backgroundImage: s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 200) : 'none',
      backdropFilter: s.backdropFilter,
      borderRadius: s.borderRadius,
      border: s.border,
      color: s.color,
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      textTransform: s.textTransform,
      textAlign: s.textAlign,
      objectFit: s.objectFit,
      objectPosition: s.objectPosition,
      aspectRatio: s.aspectRatio,
      overflow: s.overflow,
      pointerEvents: s.pointerEvents,
    }
  }

  // Walk first 250 elements in top ~2500px or fixed elements
  const nodes = []
  const walk = (el, depth = 0) => {
    if (nodes.length > 350 || depth > 14) return
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    // Skip deeply hidden scripts/styles/noscript
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK', 'META'].includes(el.tagName)) return
    const isFixed = s.position === 'fixed' || s.position === 'sticky'
    const inTopBand = r.top < 2200 && r.bottom > -200
    if (depth <= 4 || isFixed || inTopBand) {
      const directText = [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .filter(Boolean)
        .join(' ')
      nodes.push({
        depth,
        tag: el.tagName.toLowerCase(),
        id: el.id || undefined,
        className: typeof el.className === 'string' ? el.className : el.getAttribute('class') || undefined,
        role: el.getAttribute('role') || undefined,
        ariaLabel: el.getAttribute('aria-label') || undefined,
        href: el.getAttribute('href') || undefined,
        src: el.tagName === 'IMG' ? el.currentSrc || el.src : undefined,
        alt: el.tagName === 'IMG' ? el.alt : undefined,
        natural: el.tagName === 'IMG' ? { w: el.naturalWidth, h: el.naturalHeight } : undefined,
        svgViewBox: el.tagName.toLowerCase() === 'svg' ? el.getAttribute('viewBox') : undefined,
        text: directText || undefined,
        rect: rectOf(el),
        styles: interestingStyles(el),
      })
      if (el.tagName.toLowerCase() === 'svg') return
      for (const child of el.children) walk(child, depth + 1)
    }
  }
  walk(document.body, 0)

  const stylesheets = [...document.styleSheets].map((sheet) => {
    try {
      return { href: sheet.href, ruleCount: sheet.cssRules.length }
    } catch {
      return { href: sheet.href, ruleCount: 'cross-origin' }
    }
  })

  return {
    url: location.href,
    title: document.title,
    scrollHeight: document.documentElement.scrollHeight,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    stylesheets,
    nodeCount: nodes.length,
    nodes,
  }
})

await browser.close()
const jsonPath = `.measure/inspect/${outPrefix}-${width}x${height}-y${scrollY}.json`
writeFileSync(jsonPath, JSON.stringify(info, null, 2))
console.log(`Wrote ${pngPath} and ${jsonPath} (${info.nodeCount} nodes, scrollHeight=${info.scrollHeight})`)
