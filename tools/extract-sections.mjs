// Extract DOM structure, CSS rules, and JS animation code for Hero scroll,
// Launch Trailer (Meet the Developer), Ultimate Edition (Services), and cursor glow
// from the live site.
// Usage: node tools/extract-sections.mjs
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const outDir = '.measure/sections-extract'
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
})

const jsUrls = new Set()
page.on('response', (res) => {
  const u = res.url()
  if (u.includes('/_next/static/chunks/') && u.endsWith('.js')) jsUrls.add(u)
})

await page.goto('https://www.rockstargames.com/VI', { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {})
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

// Strip promo banner for clean measurements
await page.evaluate(() => {
  document.querySelectorAll('[data-banner="true"], ._1bkvte7').forEach((el) => el.remove())
  const nav = document.querySelector('nav._12q75i51')
  if (nav) nav.style.setProperty('--_1qwkqln1', '0px')
})
await page.waitForTimeout(200)

// 1. Dump top-level sections & detailed DOM tree for first 4 major blocks
const domDump = await page.evaluate(() => {
  const describe = (el, depth = 0, maxDepth = 7) => {
    if (!el || depth > maxDepth) return null
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    const cls = typeof el.className === 'string' ? el.className : el.getAttribute('class') || ''
    const directText = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .filter(Boolean)
      .join(' ')
    const node = {
      tag: el.tagName.toLowerCase(),
      id: el.id || undefined,
      cls: cls || undefined,
      aria: el.getAttribute('aria-label') || undefined,
      role: el.getAttribute('role') || undefined,
      dataAttrs: Object.fromEntries(
        [...el.attributes].filter((a) => a.name.startsWith('data-')).map((a) => [a.name, a.value]),
      ),
      text: directText || undefined,
      rect: {
        x: Math.round(r.x),
        y: Math.round(r.y + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      },
      style: {
        pos: s.position,
        disp: s.display,
        z: s.zIndex,
        op: s.opacity,
      },
    }
    if (el.tagName === 'IMG') {
      node.img = {
        src: (el.currentSrc || el.src || '').split('/').pop()?.split('?')[0],
        nat: `${el.naturalWidth}x${el.naturalHeight}`,
        fit: s.objectFit,
        pos: s.objectPosition,
      }
    }
    if (el.tagName === 'VIDEO') {
      node.video = {
        src: (el.currentSrc || el.src || '').slice(0, 120),
        poster: (el.poster || '').slice(0, 120),
        dur: el.duration,
        w: el.videoWidth,
        h: el.videoHeight,
      }
    }
    if (Object.keys(node.dataAttrs).length === 0) delete node.dataAttrs
    const children = [...el.children]
      .filter((c) => c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE' && c.tagName !== 'SVG')
      .map((c) => describe(c, depth + 1, maxDepth))
      .filter(Boolean)
    if (children.length) node.children = children
    return node
  }

  const main = document.querySelector('main') || document.body
  const sections = [...main.children].map((c, i) => ({
    index: i,
    tag: c.tagName.toLowerCase(),
    id: c.id || '',
    cls: typeof c.className === 'string' ? c.className : '',
    textPreview: (c.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160),
    rect: (() => {
      const r = c.getBoundingClientRect()
      return { y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }
    })(),
  }))

  // Collect detailed trees for the first 5 children of main + fixed background elements
  const detailed = [...main.children].slice(0, 5).map((c) => describe(c, 0, 8))
  const bgSiblings = [...document.body.querySelectorAll('._1637kzg5, ._1637kzg6, ._1637kzg7, ._1637kzg0')].map((c) =>
    describe(c, 0, 3),
  )

  return {
    scrollHeight: document.documentElement.scrollHeight,
    sections,
    bgSiblings,
    detailed,
  }
})

writeFileSync(`${outDir}/dom.json`, JSON.stringify(domDump, null, 2))
console.log('Top-level main children:', domDump.sections.length)
for (const s of domDump.sections) {
  console.log(`  [${s.index}] <${s.tag} id="${s.id}" class="${s.cls}"> y=${s.rect.y} h=${s.rect.h} | ${s.textPreview.slice(0, 80)}`)
}

// 2. Collect all unique class prefixes from detailed trees + bgSiblings
const classPrefixes = new Set(['_1637kzg', '_191jtbm', '_12q75i5'])
const walkClasses = (node) => {
  if (!node) return
  if (node.cls) {
    for (const c of node.cls.split(/\s+/)) {
      if (c.length >= 6) classPrefixes.add(c.slice(0, 8))
    }
  }
  if (node.children) node.children.forEach(walkClasses)
}
domDump.detailed.forEach(walkClasses)
domDump.bgSiblings.forEach(walkClasses)

const cssRules = await page.evaluate((pfxs) => {
  const matched = []
  const inspectRule = (rule) => {
    if (rule.cssRules && rule.cssRules.length) {
      const head = rule.conditionText
        ? `@media ${rule.conditionText}`
        : rule.name
          ? `@keyframes ${rule.name}`
          : rule.selectorText || ''
      const inner = []
      for (const r of rule.cssRules) {
        const res = inspectRule(r)
        if (res) inner.push(res)
      }
      if (inner.length) return `${head} {\n${inner.map((s) => '  ' + s).join('\n')}\n}`
      return null
    }
    const text = rule.cssText || ''
    if (pfxs.some((p) => text.includes(p))) return text
    return null
  }
  for (const sheet of document.styleSheets) {
    let rules
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    for (const r of rules) {
      const res = inspectRule(r)
      if (res) matched.push(res)
    }
  }
  return matched
}, [...classPrefixes])

writeFileSync(`${outDir}/styles.css`, cssRules.join('\n'))
console.log(`Extracted ${cssRules.length} CSS rules for ${classPrefixes.size} prefixes`)

// 3. Fetch JS chunks and save all chunks that reference ScrollTrigger, Lenis, hero scroll, trailer, ultimate edition, or cursor glow
const jsMatches = []
for (const url of jsUrls) {
  const text = await page.evaluate(async (u) => {
    try {
      const r = await fetch(u)
      return await r.text()
    } catch {
      return ''
    }
  }, url)
  const name = url.split('/').pop()
  const hits = []
  for (const needle of [
    'ScrollTrigger',
    'Lenis',
    'lenis',
    '_1637kzg7',
    '_191jtbm0',
    'currentTime',
    'scrub',
    'pin:',
    'pinSpacing',
    'ultimate',
    'trailer',
  ]) {
    if (text.includes(needle)) hits.push(needle)
  }
  if (hits.length > 0 && text.length < 300000) {
    writeFileSync(`${outDir}/chunk-${name}`, text)
    jsMatches.push({ name, size: text.length, hits })
  } else if (hits.length > 0) {
    jsMatches.push({ name, size: text.length, hits, skippedFullSave: true })
  }
}

writeFileSync(`${outDir}/js-index.json`, JSON.stringify(jsMatches, null, 2))
console.log(`Saved JS chunks:`)
for (const m of jsMatches) console.log(`  ${m.name} (${m.size}B): ${m.hits.join(', ')}`)

await browser.close()
