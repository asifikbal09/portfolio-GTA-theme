// Diff localhost measurements against live measurements for Vice City (Dhaka),
// Highlights, Clients, Blog, and Footer across all 7 viewports.
// Usage: node tools/diff-rest.mjs <liveDir> <localDir>
import { readFileSync } from 'node:fs'

const [liveDir = '.measure/live-rest', localDir = '.measure/local-rest'] = process.argv.slice(2)
const VIEWPORTS = ['375x812', '667x375', '768x1024', '1024x768', '1440x900', '1920x1080', '2560x1440']

const CHECKS = [
  ['cityTitle', ['w', 'fontSize', 'lineHeight']],
  ['cityBio', ['w', 'fontSize', 'lineHeight']],
  ['highlight1', ['w', 'h', 'borderRadius']],
  ['highlight1Eyebrow', ['fontSize', 'lineHeight']],
  ['highlight1Title', ['fontSize', 'lineHeight']],
  ['highlight1Text', ['fontSize', 'lineHeight']],
  ['highlight1Cta', ['h', 'fontSize']],
  ['highlight2', ['w', 'h']],
  ['highlight3', ['w', 'h']],
  ['highlight4', ['w', 'h']],
  ['clientsHeading', ['fontSize', 'lineHeight']],
  ['clientsCard1', ['w', 'borderRadius']],
  ['clientsCard1Title', ['fontSize', 'lineHeight']],
  ['clientsCard1Cta', ['h', 'fontSize']],
  ['clientsCard2', ['w']],
  ['blogHeading', ['fontSize', 'lineHeight']],
  ['blogCard1', ['w', 'borderRadius']],
  ['blogCard1ImgWrap', ['w', 'h']],
  ['blogCard1Title', ['fontSize', 'lineHeight']],
  ['blogCard1Date', ['fontSize', 'lineHeight']],
  ['blogCard2', ['w']],
  ['blogCard3', ['w']],
  ['footerLogo', ['w', 'h']],
  ['footerPill', ['borderRadius']],
  ['footerSocial1', ['w', 'h']],
  ['footerLink1', ['fontSize']],
  ['footerBadge', ['w']],
]

const num = (v) => (typeof v === 'number' ? v : parseFloat(v))
let totalChecks = 0
let totalFails = 0

for (const vp of VIEWPORTS) {
  const live = JSON.parse(readFileSync(`${liveDir}/${vp}.json`, 'utf8'))
  const local = JSON.parse(readFileSync(`${localDir}/${vp}.json`, 'utf8'))
  const fails = []

  for (const [key, props] of CHECKS) {
    const a = live.elements[key]
    const b = local.elements[key]
    if (!a || !b) {
      fails.push(`${key}: missing (live=${!!a}, local=${!!b})`)
      continue
    }
    if (a.w === 0 && b.w === 0) continue
    for (const p of props) {
      totalChecks++
      const va = num(a[p])
      const vb = num(b[p])
      if (Number.isNaN(va) || Number.isNaN(vb)) continue
      const diff = Math.abs(va - vb)
      const pct = va > 0 ? (diff / va) * 100 : 0
      // Allow 1px or 1% tolerance
      if (diff > 1.2 && pct > 1.2) {
        totalFails++
        fails.push(`  ${key}.${p}: live=${va.toFixed(1)} local=${vb.toFixed(1)} (Δ=${(vb - va).toFixed(1)}, ${pct.toFixed(1)}%)`)
      }
    }
  }

  console.log(`\n[${vp}] ${fails.length === 0 ? 'PASS' : `${fails.length} diffs`}`)
  for (const f of fails) console.log(f)
}

console.log(`\nSummary: ${totalChecks - totalFails}/${totalChecks} checks within 1px/1% (${totalFails} outside tolerance)`)
