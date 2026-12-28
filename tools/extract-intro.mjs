// Extract live site's JS and CSS code for the Loader and Hero intro animation.
// Usage: node tools/extract-intro.mjs
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'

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
await page.waitForTimeout(2000)

// Grab loader CSS rules (_2qmne3*) and chevron animation (_1smfa210)
const cssSnippets = await page.evaluate(() => {
  const out = []
  for (const sheet of document.styleSheets) {
    let rules
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    for (const r of rules) {
      const t = r.cssText || ''
      if (t.includes('_2qmne3') || t.includes('_1smfa210')) out.push(t)
    }
  }
  return out
})

// Fetch JS chunks and search for hero/loader identifiers
const matches = []
for (const url of jsUrls) {
  const text = await page.evaluate(async (u) => {
    try {
      const r = await fetch(u)
      return await r.text()
    } catch {
      return ''
    }
  }, url)
  if (
    text.includes('_191jtbm0') ||
    text.includes('_2qmne33') ||
    text.includes('shard0') ||
    text.includes('poster_logo')
  ) {
    const name = url.split('/').pop()
    const snippets = []
    for (const needle of ['_191jtbm0', '_2qmne33', 'shard0', 'poster_logo', 'poster_full']) {
      let idx = 0
      while ((idx = text.indexOf(needle, idx)) !== -1) {
        const start = Math.max(0, idx - 800)
        const end = Math.min(text.length, idx + 4000)
        snippets.push({ needle, pos: idx, code: text.slice(start, end) })
        idx += needle.length
        if (snippets.length >= 12) break
      }
    }
    matches.push({ name, url, size: text.length, snippets })
  }
}

await browser.close()
mkdirSync('.measure/intro-code', { recursive: true })
writeFileSync('.measure/intro-code/loader-css.txt', cssSnippets.join('\n\n'))
writeFileSync('.measure/intro-code/js-matches.json', JSON.stringify(matches, null, 2))
console.log(`CSS rules: ${cssSnippets.length}, JS chunks matched: ${matches.length}`)
for (const m of matches) console.log(`  ${m.name} (${m.size} bytes): ${m.snippets.length} snippets`)
