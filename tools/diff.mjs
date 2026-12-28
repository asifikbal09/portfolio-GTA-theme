// Reusable layout diff tool comparing two measurements.json files (live vs localhost).
// Usage: node tools/diff.mjs <live.json> <local.json> [--tol-px=1] [--tol-pct=1] [--only=key1,key2]
import { readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const [livePath, localPath] = args.filter((a) => !a.startsWith('--'))
if (!livePath || !localPath) {
  console.error('Usage: node tools/diff.mjs <live.json> <local.json> [--tol-px=1] [--tol-pct=1]')
  process.exit(1)
}
const opt = (name, def) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : def
}
const tolPx = Number(opt('tol-px', '1'))
const tolPct = Number(opt('tol-pct', '1'))
const only = opt('only', '') ? new Set(opt('only', '').split(',')) : null

const live = JSON.parse(readFileSync(livePath, 'utf8'))
const local = JSON.parse(readFileSync(localPath, 'utf8'))

const num = (v) => (typeof v === 'number' ? v : parseFloat(v))
const withinTol = (a, b) => {
  const diff = Math.abs(a - b)
  if (diff <= tolPx) return true
  const base = Math.max(Math.abs(a), Math.abs(b))
  if (base > 0 && (diff / base) * 100 <= tolPct) return true
  return false
}

let totalChecks = 0
let totalMismatches = 0

for (const vp of Object.keys(live.viewports)) {
  const lv = live.viewports[vp]
  const lc = local.viewports[vp]
  if (!lc) {
    console.log(`\n[${vp}] MISSING in local measurements`)
    totalMismatches++
    continue
  }
  const lvEl = lv.elements || lv[0]?.elements
  const lcEl = lc.elements || lc[0]?.elements
  const issues = []

  if (lc.scrollWidth > lc.innerWidth) {
    issues.push(`  HORIZONTAL OVERFLOW: scrollWidth=${lc.scrollWidth} > innerWidth=${lc.innerWidth}`)
  }

  for (const key of Object.keys(lvEl)) {
    if (only && !only.has(key)) continue
    const a = lvEl[key]
    const b = lcEl[key]
    if (!a && !b) continue
    if (!a || !b) {
      issues.push(`  ${key}: missing in ${!a ? 'live' : 'local'}`)
      totalMismatches++
      continue
    }

    // Both hidden (0x0 or display:none) -> match
    const aHidden = a.display === 'none' || (a.rect.w === 0 && a.rect.h === 0)
    const bHidden = b.display === 'none' || (b.rect.w === 0 && b.rect.h === 0)
    if (aHidden && bHidden) {
      totalChecks++
      continue
    }
    if (aHidden !== bHidden) {
      issues.push(`  ${key}: visibility mismatch (live=${aHidden ? 'hidden' : 'shown'} local=${bHidden ? 'hidden' : 'shown'})`)
      totalMismatches++
      continue
    }

    const diffs = []
    for (const k of ['x', 'y', 'w', 'h']) {
      totalChecks++
      if (!withinTol(a.rect[k], b.rect[k])) {
        const d = (b.rect[k] - a.rect[k]).toFixed(2)
        diffs.push(`${k}: ${a.rect[k]} vs ${b.rect[k]} (${d > 0 ? '+' : ''}${d}px)`)
      }
    }

    for (const prop of ['fontSize', 'lineHeight', 'fontWeight', 'color', 'backgroundColor', 'borderRadius']) {
      totalChecks++
      if (prop === 'fontSize' || prop === 'lineHeight') {
        const av = num(a[prop])
        const bv = num(b[prop])
        if (!Number.isNaN(av) && !Number.isNaN(bv) && !withinTol(av, bv)) {
          diffs.push(`${prop}: ${a[prop]} vs ${b[prop]}`)
        }
      } else if (a[prop] !== b[prop]) {
        diffs.push(`${prop}: ${a[prop]} vs ${b[prop]}`)
      }
    }

    if (diffs.length) {
      totalMismatches += diffs.length
      issues.push(`  ${key}: ${diffs.join(' | ')}`)
    }
  }

  if (issues.length === 0) {
    console.log(`[${vp}] PASS (0 diffs)`)
  } else {
    console.log(`\n[${vp}] ${issues.length} element(s) differ:`)
    for (const line of issues) console.log(line)
  }
}

console.log(`\nSummary: ${totalChecks} checks, ${totalMismatches} diffs (tolerance: ${tolPx}px / ${tolPct}%)`)
