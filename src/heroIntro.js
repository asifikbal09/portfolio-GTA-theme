import gsap from 'gsap'

import dShard01 from './assets/site/hero/desktop/shard-01.avif'
import dShard02 from './assets/site/hero/desktop/shard-02.avif'
import dShard03 from './assets/site/hero/desktop/shard-03.avif'
import dShard04 from './assets/site/hero/desktop/shard-04.avif'
import dShard05 from './assets/site/hero/desktop/shard-05.avif'
import dShard06 from './assets/site/hero/desktop/shard-06.avif'
import dShard07 from './assets/site/hero/desktop/shard-07.avif'
import dShard08 from './assets/site/hero/desktop/shard-08.avif'
import dShard09 from './assets/site/hero/desktop/shard-09.avif'
import dShard10 from './assets/site/hero/desktop/shard-10.avif'
import dLogoVi from './assets/site/hero/desktop/logo-vi.avif'
import dLogoGta from './assets/site/hero/desktop/logo-gta.avif'
import dPoster from './assets/site/hero/desktop/poster.avif'
import dPosterLogo from './assets/site/hero/desktop/poster-logo.avif'

import mShard01 from './assets/site/hero/mobile/shard-01.avif'
import mShard02 from './assets/site/hero/mobile/shard-02.avif'
import mShard03 from './assets/site/hero/mobile/shard-03.avif'
import mShard04 from './assets/site/hero/mobile/shard-04.avif'
import mShard05 from './assets/site/hero/mobile/shard-05.avif'
import mShard06 from './assets/site/hero/mobile/shard-06.avif'
import mShard07 from './assets/site/hero/mobile/shard-07.avif'
import mShard08 from './assets/site/hero/mobile/shard-08.avif'
import mShard09 from './assets/site/hero/mobile/shard-09.avif'
import mShard10 from './assets/site/hero/mobile/shard-10.avif'
import mLogoVi from './assets/site/hero/mobile/logo-vi.avif'
import mLogoGta from './assets/site/hero/mobile/logo-gta.avif'
import mPoster from './assets/site/hero/mobile/poster.avif'
import mPosterLogo from './assets/site/hero/mobile/poster-logo.avif'

const TINT_COLOR = '#0C0D1B'
const HERO_ENTER_DURATION = 2.75
const TOTAL_FRAMES = 140
const SHARD_FADE_IN_DELAY = 0.2

// Layer order & staggered z-depths so each individual shard visibly flies in from the edges
// and locks together into the collage before the logo reveals.
export const DESKTOP_LAYERS = [
  { src: dShard02, alpha: 0, z: -2200, startDelay: 0.05, revealDelay: 0.25, kind: 'shard' },
  { src: dShard01, alpha: 0, z: -2750, startDelay: 0.14, revealDelay: 0.36, kind: 'shard' },
  { src: dShard09, alpha: 0, z: -3100, startDelay: 0.22, revealDelay: 0.48, kind: 'shard' },
  { src: dShard06, alpha: 0, z: -3450, startDelay: 0.30, revealDelay: 0.60, kind: 'shard' },
  { src: dShard03, alpha: 0, z: -3700, startDelay: 0.38, revealDelay: 0.72, kind: 'shard' },
  { src: dShard07, alpha: 0, z: -3950, startDelay: 0.46, revealDelay: 0.84, kind: 'shard' },
  { src: dShard08, alpha: 0, z: -4150, startDelay: 0.54, revealDelay: 0.96, kind: 'shard' },
  { src: dShard04, alpha: 0, z: -4350, startDelay: 0.62, revealDelay: 1.08, kind: 'shard' },
  { src: dShard05, alpha: 0, z: -4550, startDelay: 0.70, revealDelay: 1.20, kind: 'shard' },
  { src: dShard10, alpha: 0, z: -3600, startDelay: 0.45, kind: 'hole' },
  { src: dLogoVi, alpha: 0, z: -3600, startDelay: 0.35, kind: 'vi' },
  { src: dLogoGta, alpha: 1, z: -4100, startDelay: 0.40, kind: 'gta' },
]

export const MOBILE_LAYERS = [
  { src: mShard02, alpha: 0, z: -2200, startDelay: 0.05, revealDelay: 0.25, kind: 'shard' },
  { src: mShard07, alpha: 0, z: -2700, startDelay: 0.14, revealDelay: 0.36, kind: 'shard' },
  { src: mShard05, alpha: 0, z: -3050, startDelay: 0.22, revealDelay: 0.48, kind: 'shard' },
  { src: mShard04, alpha: 0, z: -3400, startDelay: 0.30, revealDelay: 0.60, kind: 'shard' },
  { src: mShard03, alpha: 0, z: -3650, startDelay: 0.38, revealDelay: 0.72, kind: 'shard' },
  { src: mShard01, alpha: 0, z: -3900, startDelay: 0.46, revealDelay: 0.84, kind: 'shard' },
  { src: mShard10, alpha: 0, z: -4100, startDelay: 0.54, revealDelay: 0.96, kind: 'shard' },
  { src: mShard09, alpha: 0, z: -4300, startDelay: 0.62, revealDelay: 1.08, kind: 'shard' },
  { src: mShard08, alpha: 0, z: -4500, startDelay: 0.70, revealDelay: 1.20, kind: 'shard' },
  { src: mShard06, alpha: 0, z: -3600, startDelay: 0.45, kind: 'hole' },
  { src: mLogoVi, alpha: 0, z: -3600, startDelay: 0.35, kind: 'vi' },
  { src: mLogoGta, alpha: 1, z: -4100, startDelay: 0.40, kind: 'gta' },
]

export function getHeroVariant() {
  return window.matchMedia('(max-aspect-ratio: 1 / 1)').matches ? 'mobile' : 'desktop'
}

function loadAndDecode(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    if (img.decode) {
      img.decode().then(() => resolve(img)).catch(() => {
        if (img.complete && img.naturalWidth > 0) resolve(img)
        else reject(new Error(`Failed to decode ${src}`))
      })
    } else if (img.complete) {
      resolve(img)
    } else {
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error(`Failed to load ${src}`))
    }
  })
}

// Preload & decode all hero images for the active viewport + document fonts.
export async function preloadHeroAssets(variant) {
  const layerSpecs = variant === 'mobile' ? MOBILE_LAYERS : DESKTOP_LAYERS
  const posterUrls = variant === 'mobile' ? [mPoster, mPosterLogo] : [dPoster, dPosterLogo]

  const [layerImages] = await Promise.all([
    Promise.all(layerSpecs.map((spec) => loadAndDecode(spec.src))),
    Promise.all(posterUrls.map((src) => loadAndDecode(src))),
    document.fonts.ready,
  ])

  return { variant, layerSpecs, layerImages }
}

// Render all 12 intro layers onto the 2D canvas using Rockstar's perspective projection,
// silhouette tint reveal, soft vertical mask wipe, and colored drop shadows.
function drawFrame(ctx, canvas, layers, images, camera, scratch) {
  const cw = canvas.clientWidth
  const ch = canvas.clientHeight
  if (!cw || !ch || !images.length) return

  ctx.clearRect(0, 0, cw, ch)
  ctx.save()

  const cx = cw / 2
  const cy = ch / 2
  ctx.translate(cx, cy)
  ctx.scale(camera, camera)
  ctx.translate(-cx, -cy)

  const iw = images[0].naturalWidth
  const ih = images[0].naturalHeight
  const gx = (cw - iw) / 2
  const gy = (ch - ih) / 2
  const hx = iw / 2
  const hy = ih / 2
  const dx = Math.round(-hx)
  const dy = Math.round(-hy)

  if (scratch.canvas.width !== iw || scratch.canvas.height !== ih) {
    scratch.canvas.width = iw
    scratch.canvas.height = ih
  }
  const sctx = scratch.ctx

  for (let i = 0; i < layers.length; i++) {
    const o = layers[i]
    if (!o.visible || o.alpha <= 0) continue

    const img = images[i]
    const l = 5000 / (5000 + Math.max(o.z, -4999))
    const px = o.x * l
    const py = o.y * l
    const sc = o.scale * l

    ctx.save()
    ctx.globalAlpha = o.alpha
    ctx.translate(gx + px + hx, gy + py + hy)
    if (sc !== 1) ctx.scale(sc, sc)

    // Colored glow shadow (pink #FFACFD on VI, gold #FFD398 on wordmark)
    if (o.shadowOpacity > 0) {
      sctx.clearRect(0, 0, iw, ih)
      sctx.drawImage(img, 0, 0)
      sctx.save()
      sctx.globalCompositeOperation = 'source-in'
      sctx.fillStyle = o.shadowColor
      sctx.fillRect(0, 0, iw, ih)
      sctx.restore()

      ctx.save()
      ctx.globalAlpha = o.shadowOpacity
      ctx.filter = o.shadowBlur > 0 ? `blur(${o.shadowBlur}px)` : 'none'
      ctx.drawImage(scratch.canvas, dx, dy)
      ctx.restore()
    }

    // Soft top-to-bottom reveal mask (used on logo-gta)
    const m = Math.max(0, Math.min(1, o.mask))
    if (m <= 0) {
      ctx.restore()
      continue
    }
    if (m >= 1) {
      ctx.drawImage(img, dx, dy)
    } else {
      const cutY = Math.round(ih * m)
      const soft = Math.min(Math.round(o.maskSoftness), cutY, ih * 0.5)
      const solidEnd = Math.max(cutY - soft, 0)
      sctx.clearRect(0, 0, iw, ih)
      sctx.drawImage(img, 0, 0)
      sctx.clearRect(0, cutY, iw, ih - cutY)
      if (soft > 0 && cutY > 0) {
        const grad = sctx.createLinearGradient(0, 0, 0, cutY)
        grad.addColorStop(0, 'rgba(255,255,255,1)')
        grad.addColorStop(solidEnd / cutY, 'rgba(255,255,255,1)')
        grad.addColorStop(1, 'rgba(255,255,255,0)')
        sctx.save()
        sctx.globalCompositeOperation = 'destination-in'
        sctx.fillStyle = grad
        sctx.fillRect(0, 0, iw, cutY)
        sctx.restore()
      }
      ctx.drawImage(scratch.canvas, dx, dy)
    }

    // Dark silhouette tint that clears as each shard flies in
    if (o.reveal > 0) {
      sctx.clearRect(0, 0, iw, ih)
      sctx.drawImage(img, 0, 0)
      sctx.save()
      sctx.globalCompositeOperation = 'source-in'
      sctx.fillStyle = TINT_COLOR
      sctx.fillRect(0, 0, iw, ih)
      sctx.restore()

      ctx.save()
      ctx.globalAlpha = o.reveal
      ctx.drawImage(scratch.canvas, dx, dy)
      ctx.restore()
    }

    ctx.restore()
  }

  ctx.restore()
}

// Build and start the full GSAP Hero intro timeline matching rockstargames.com/VI.
export function playHeroIntro({
  canvas,
  posterBox,
  stackEl,
  posterLayers,
  primaryUiEls,
  secondaryUiEls,
  chevronEl,
  layerSpecs,
  layerImages,
  onComplete,
}) {
  const ctx = canvas.getContext('2d')
  if (!ctx || !layerImages.length) {
    onComplete?.()
    return () => {}
  }

  // Size backing canvas at devicePixelRatio
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cw = canvas.clientWidth
  const ch = canvas.clientHeight
  canvas.width = Math.max(1, Math.round(cw * dpr))
  canvas.height = Math.max(1, Math.round(ch * dpr))
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  // Compute exact endCamera so settled canvas matches object-fit: contain/cover on posterBox pixel-for-pixel
  const boxRect = posterBox.getBoundingClientRect()
  const iw = layerImages[0].naturalWidth
  const ih = layerImages[0].naturalHeight
  const endCamera = Math.min(boxRect.width / iw, boxRect.height / ih)

  const scratchCanvas =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(iw, ih)
      : Object.assign(document.createElement('canvas'), { width: iw, height: ih })
  const scratchCtx = scratchCanvas.getContext('2d')
  scratchCtx.imageSmoothingEnabled = false
  const scratch = { canvas: scratchCanvas, ctx: scratchCtx }

  const layers = layerSpecs.map((spec) => ({
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    alpha: spec.alpha,
    reveal: 0,
    visible: true,
    shadowColor: 'rgba(0,0,0,0)',
    shadowOpacity: 0,
    shadowBlur: 0,
    mask: 1,
    maskSoftness: 200,
    kind: spec.kind,
  }))

  const shardLayers = layers.filter((l) => l.kind === 'shard')
  const holeLayer = layers.find((l) => l.kind === 'hole')
  const viLayer = layers.find((l) => l.kind === 'vi')
  const gtaLayer = layers.find((l) => l.kind === 'gta')

  let rafId = 0
  const render = () => {
    rafId = 0
    drawFrame(ctx, canvas, layers, layerImages, endCamera, scratch)
  }
  const scheduleRender = () => {
    if (!rafId) rafId = requestAnimationFrame(render)
  }

  const scaleDur = (190 / TOTAL_FRAMES) * HERO_ENTER_DURATION // 3.52857s
  const btnDur = (42 / TOTAL_FRAMES) * HERO_ENTER_DURATION // 0.78s
  const uiDur = (81 / TOTAL_FRAMES) * HERO_ENTER_DURATION // 1.50429s
  const isUltrawide = window.matchMedia(
    '(min-aspect-ratio: 2.25 / 1), (min-width: 0px) and (max-width: 767.98px) and (min-aspect-ratio: 2 / 1)',
  ).matches
  const gtaMaskDur = isUltrawide ? 1.4857142857142858 : 2.1357142857142857

  const tl = gsap.timeline({
    defaults: { duration: HERO_ENTER_DURATION, ease: 'power3.inOut' },
    onUpdate: scheduleRender,
    onComplete: () => {
      // Render exact final frame before crossfading static poster + matte border on top
      drawFrame(ctx, canvas, layers, layerImages, endCamera, scratch)
      posterBox.dataset.introDone = 'true'
      gsap.to([...posterLayers, chevronEl].filter(Boolean), {
        autoAlpha: 1,
        duration: 0.5,
        ease: 'sine.inOut',
        onComplete: () => {
          gsap.set(canvas, { opacity: 0 })
          onComplete?.()
        },
      })
    },
  })

  // 1. Per-layer staggered z-flight + silhouette tint reveal so each shard is clearly seen converging
  layerSpecs.forEach((spec, idx) => {
    const layer = layers[idx]
    const delay = spec.startDelay ?? 0
    const flightDur = HERO_ENTER_DURATION - delay
    tl.from(layer, { z: spec.z, duration: flightDur, ease: 'power3.out' }, delay)
    if (spec.kind === 'shard') {
      tl.to(layer, { alpha: 0.78, duration: 0.35, ease: 'power1.out' }, Math.max(SHARD_FADE_IN_DELAY, delay))
      if (spec.revealDelay != null) {
        tl.from(
          layer,
          { reveal: 0.65, ease: 'power2.out', duration: HERO_ENTER_DURATION - spec.revealDelay },
          spec.revealDelay,
        )
      }
    }
  })

  // 2. Gradient VI fade + pink glow (enters as the shards lock in)
  tl.to(viLayer, { alpha: 1, duration: 0.56, ease: 'none' }, 1.95)
  tl.fromTo(
    viLayer,
    { shadowColor: '#FFACFD', shadowOpacity: 0, shadowBlur: 18 },
    { shadowOpacity: 1, shadowBlur: 108, duration: 0.93, ease: 'none' },
    2.25,
  )

  // 3. White wordmark top-to-bottom mask wipe + gold glow
  tl.from(gtaLayer, { mask: 0, duration: gtaMaskDur, ease: 'power1.out' }, 2.05)
  tl.fromTo(
    gtaLayer,
    { shadowColor: '#FFD398', shadowOpacity: 0, shadowBlur: 15 },
    { shadowOpacity: 1, duration: 0.56, ease: 'none' },
    2.65,
  )

  // 4. Center strip fades in behind logo
  if (holeLayer) {
    tl.to(holeLayer, { alpha: 1, duration: 0.46, ease: 'sine.inOut' }, 2.5)
  }

  // 5. Logo glows fade out
  tl.to([viLayer, gtaLayer], { shadowOpacity: 0, duration: 1.05, ease: 'power2.in' }, 3.15)

  // 6. Shards brighten from 0.78 -> 1.0 after landing
  tl.addLabel('afterShardsLand', HERO_ENTER_DURATION)
  tl.to(shardLayers, { alpha: 1, duration: 0.9, ease: 'sine.inOut' }, 'afterShardsLand')

  // 7. Hero stack camera zoom-out (scale 1.32 -> 1) + fast fade in so shards are bright immediately
  tl.from(stackEl, { scale: 1.32, duration: scaleDur, ease: 'power2.inOut', clearProps: 'transform' }, 0)
  tl.from(stackEl, { autoAlpha: 0, duration: 0.5, ease: 'power1.out' }, 0)

  // 8. Hero UI & Navbar fade in after shards land
  tl.fromTo(
    primaryUiEls.filter(Boolean),
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: btnDur, ease: 'power1.in', clearProps: 'opacity,visibility' },
    HERO_ENTER_DURATION,
  )
  tl.fromTo(
    secondaryUiEls.filter(Boolean),
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: uiDur, ease: 'power1.inOut', clearProps: 'opacity,visibility' },
    HERO_ENTER_DURATION,
  )

  // Draw initial frame immediately
  render()

  return () => {
    if (rafId) cancelAnimationFrame(rafId)
    tl.kill()
  }
}
