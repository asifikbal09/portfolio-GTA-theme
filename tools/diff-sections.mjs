// Compare live vs localhost measurements produced by tools/measure-sections.mjs.
// Usage: node tools/diff-sections.mjs <liveJson> <localJson>
import { readFileSync } from 'node:fs'

const [liveFile = '.measure/live-sections/measurements.json', localFile = '.measure/local-sections/measurements.json'] =
  process.argv.slice(2)

const live = JSON.parse(readFileSync(liveFile, 'utf8'))
const local = JSON.parse(readFileSync(localFile, 'utf8'))

// Structural elements whose exact geometry/styles must match within 1px / 1%.
// Text elements (titles, body copy, CTAs) have different copy lengths so we compare fontSize/lineHeight/color/x, not text width/height.
const BOX_KEYS = [
  'nav',
  'cursorGlow',
  'hero',
  'heroInner',
  'meetScene',
  'meetScenePlay',
  'meetCardsWrap',
  'meetFeaturedDesktop',
  'meetFeaturedMobile',
  'meetProjectTrack',
  'meetProjectCard1',
  'meetProjectCard2',
  'meetProjectCard3',
  'servicesVideoWrap',
  'servicesVideoBox',
  'servicesCardsWrap',
  'servicesTallCard',
  'servicesWideCard',
]

const TEXT_KEYS = [
  'meetSceneEyebrow',
  'meetSceneTitle',
  'meetProjectEyebrow1',
  'meetProjectTitle1',
  'servicesTallTitle',
  'servicesTallText',
  'servicesTallCta',
  'servicesWideEyebrow',
  'servicesWideTitle',
  'servicesWideText',
  'servicesWideCta',
]

const close = (a, b) => {
  const diff = Math.abs(a - b)
  const pct = Math.max(Math.abs(a), Math.abs(b), 1)
  return diff <= 1.5 || diff / pct <= 0.015
}

const px = (s) => parseFloat(s || '0')

let totalIssues = 0

for (const vp of Object.keys(live.viewports)) {
  const lv = live.viewports[vp]
  const lo = local.viewports[vp]
  if (!lo) {
    console.log(`[${vp}] MISSING in local`)
    totalIssues++
    continue
  }
  const issues = []
  if (lv.scrollWidth !== lo.scrollWidth) {
    issues.push(`scrollWidth: live=${lv.scrollWidth} local=${lo.scrollWidth}`)
  }

  for (const k of BOX_KEYS) {
    const a = lv.elements[k]
    const b = lo.elements[k]
    if (!a && !b) continue
    if (!a || !b) {
      issues.push(`${k}: live=${Boolean(a)} local=${Boolean(b)}`)
      continue
    }
    if (a.rect.w === 0 && b.rect.w === 0) continue
    for (const prop of ['x', 'w', 'h']) {
      if (!close(a.rect[prop], b.rect[prop])) {
        // Card heights on portrait mobile depend on copy length; report separately if portrait
        issues.push(`${k}.${prop}: live=${a.rect[prop]} local=${b.rect[prop]} (Δ=${(b.rect[prop] - a.rect[prop]).toFixed(1)})`)
      }
    }
    if (!close(px(a.borderRadius), px(b.borderRadius))) {
      issues.push(`${k}.borderRadius: live=${a.borderRadius} local=${b.borderRadius}`)
    }
  }

  for (const k of TEXT_KEYS) {
    const a = lv.elements[k]
    const b = lo.elements[k]
    if (!a || !b) continue
    if (a.rect.w === 0 && b.rect.w === 0) continue
    if (!close(px(a.fontSize), px(b.fontSize))) {
      issues.push(`${k}.fontSize: live=${a.fontSize} local=${b.fontSize}`)
    }
    if (a.color !== b.color) {
      issues.push(`${k}.color: live=${a.color} local=${b.color}`)
    }
  }

  console.log(`\n=== ${vp} (${issues.length} diffs) ===`)
  for (const i of issues) console.log('  ' + i)
  totalIssues += issues.length
}

// Compare scroll curve milestones
if (live.scrollSamples && local.scrollSamples) {
  console.log('\n=== SCROLL MILESTONES (1440x900) ===')
  const checkPoints = [0, 300, 450, 700, 900, 1200, 1600, 2000, 2950, 3300, 3700]
  for (const y of checkPoints) {
    const a = live.scrollSamples.samples.find((s) => s.scrollY === y)
    const b = local.scrollSamples.samples.find((s) => s.scrollY === y)
    if (!a || !b) continue
    console.log(
      `y=${String(y).padStart(4)} | navCta op: live=${a.navCta?.op} loc=${b.navCta?.op} | hero op/tr: live=${a.hero?.op} loc=${b.hero?.op} | meetBg op: live=${a.meetSceneBg?.op} loc=${b.meetSceneBg?.op} | svcVid op: live=${a.servicesVideo?.op} loc=${b.servicesVideo?.op}`,
    )
  }
}

console.log(`\nTotal diffs: ${totalIssues}`)
