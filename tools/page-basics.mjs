// Dump page-level basics: background colours, favicon/head links, fonts in use.
// Usage: node tools/page-basics.mjs <url> [width=1440] [selectors...]
// Writes .measure/page-basics-<host>-<width>.json and prints it.
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [url = 'https://www.rockstargames.com/VI', width = '1440', ...selectors] = process.argv.slice(2)
const w = Number(width)

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: w, height: Math.round(w * 0.5625) },
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
})
await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => console.error('goto:', e.message))
await page.waitForTimeout(3000)

const data = await page.evaluate((sels) => {
  const cs = (el) => {
    const s = getComputedStyle(el)
    return { background: s.backgroundColor, backgroundImage: s.backgroundImage, color: s.color, fontFamily: s.fontFamily }
  }
  const fontsInUse = new Map()
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el)
    if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    const key = `${s.fontFamily} | ${s.fontWeight}`
    fontsInUse.set(key, (fontsInUse.get(key) || 0) + 1)
  }
  return {
    title: document.title,
    themeColor: document.querySelector('meta[name="theme-color"]')?.content ?? null,
    headLinks: [...document.querySelectorAll('link[rel*="icon"], link[rel="manifest"], link[rel="mask-icon"]')].map((l) => ({
      rel: l.rel, href: l.href, type: l.type, sizes: l.getAttribute('sizes'),
    })),
    html: cs(document.documentElement),
    body: cs(document.body),
    fontFaces: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.style} ${f.status}`),
    fontsInUse: [...fontsInUse.entries()].sort((a, b) => b[1] - a[1]),
    selectors: Object.fromEntries(
      sels.map((sel) => {
        const el = document.querySelector(sel)
        if (!el) return [sel, null]
        const r = el.getBoundingClientRect()
        return [sel, { ...cs(el), box: { x: r.x, y: r.y, w: r.width, h: r.height } }]
      }),
    ),
  }
}, selectors)

await browser.close()
mkdirSync('.measure', { recursive: true })
const out = `.measure/page-basics-${new URL(url).host}-${w}.json`
writeFileSync(out, JSON.stringify(data, null, 2))
console.log(JSON.stringify(data, null, 2))
