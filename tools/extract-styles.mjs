// Extract exact CSS rules and CSS custom properties from a URL for specified class prefixes or selectors.
// Usage: node tools/extract-styles.mjs <url> [prefixesCommaSep] [outFile]
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [url = 'https://www.rockstargames.com/VI', prefixesArg = '', outFile = '.measure/live-css.txt'] =
  process.argv.slice(2)
const prefixes = prefixesArg ? prefixesArg.split(',').filter(Boolean) : []

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: true,
})
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
})

await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => console.error('goto:', e.message))
await page.waitForTimeout(2000)

const extracted = await page.evaluate((pfxs) => {
  const matched = []
  const vars = []
  const inspectRule = (rule, wrapper = '') => {
    if (rule.cssRules && rule.cssRules.length) {
      const head = rule.conditionText
        ? `@media ${rule.conditionText}`
        : rule.name
          ? `@keyframes ${rule.name}`
          : rule.selectorText || ''
      const inner = []
      for (const r of rule.cssRules) {
        const res = inspectRule(r, head)
        if (res) inner.push(res)
      }
      if (inner.length) return `${head} {\n${inner.map((s) => '  ' + s).join('\n')}\n}`
      return null
    }
    const text = rule.cssText || ''
    if (!pfxs.length) return text
    if (text.includes('--') && (rule.selectorText?.includes(':root') || rule.selectorText?.includes('body') || rule.selectorText?.includes('_1nfc5st') || rule.selectorText?.includes('jhqn1x'))) {
      vars.push(wrapper ? `${wrapper} { ${text} }` : text)
    }
    if (pfxs.some((p) => text.includes(p))) {
      return text
    }
    return null
  }

  for (const sheet of document.styleSheets) {
    let rules
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    for (const rule of rules) {
      const res = inspectRule(rule)
      if (res) matched.push(res)
    }
  }

  // Also grab scroll-down arrow / hero siblings so we don't miss anything inside hero
  const hero = document.querySelector('._191jtbm0')
  const heroHtmlSummary = hero
    ? [...hero.querySelectorAll('*')].map((el) => ({
        tag: el.tagName.toLowerCase(),
        cls: typeof el.className === 'string' ? el.className : el.getAttribute('class') || '',
        aria: el.getAttribute('aria-label') || '',
        text: [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(' '),
      }))
    : []

  // Grab nav html summary
  const nav = document.querySelector('nav')
  const navHtmlSummary = nav
    ? [...nav.querySelectorAll('*')].map((el) => ({
        tag: el.tagName.toLowerCase(),
        cls: typeof el.className === 'string' ? el.className : el.getAttribute('class') || '',
        aria: el.getAttribute('aria-label') || '',
        text: [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(' '),
      }))
    : []

  return { matched, vars, heroHtmlSummary, navHtmlSummary }
}, prefixes)

await browser.close()
mkdirSync('.measure', { recursive: true })
writeFileSync(
  outFile,
  `/* === VARS === */\n${extracted.vars.join('\n')}\n\n/* === MATCHED RULES (${extracted.matched.length}) === */\n${extracted.matched.join('\n')}\n`,
)
writeFileSync('.measure/hero-nav-dom.json', JSON.stringify({ nav: extracted.navHtmlSummary, hero: extracted.heroHtmlSummary }, null, 2))
console.log(`Wrote ${outFile}: ${extracted.vars.length} var rules, ${extracted.matched.length} matched rules`)
console.log(`Hero child count: ${extracted.heroHtmlSummary.length}, Nav child count: ${extracted.navHtmlSummary.length}`)
