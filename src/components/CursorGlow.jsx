import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SECTION_THEMES } from '../lib/sectionThemes.js'

// Pointer-tracking soft light + adaptive per-section backdrop matching live BackgroundProvider
// (._1637kzg5 + ._1637kzg7 in chunk-0n7cwp4-0_frz.js).
// - Outer `.cursor-glow` tracks pointer (0.4s linear quickTo) and is faded 1 <-> 0 by full-bleed
//   scene ScrollTriggers so hover brightening never fights section fades.
// - Inner `.cursor-glow-core` sits at opacity 0.5 and brightens to 1.0 (0.5s sine.inOut) when
//   hovering interactive elements (a, button, [data-cursor]).
// - On fine pointers, `.page-backdrop` uses solid dark fills (`theme.fill`) so the spotlight glow
//   stands out; on coarse pointers, the glow is hidden and `.page-backdrop` uses `theme.gradient`.
export default function CursorGlow({ glowRef, backdropRef, visible }) {
  const coreRef = useRef(null)

  // Pointer tracking + delegated hover brighten on fine pointers
  useEffect(() => {
    const el = glowRef?.current
    const core = coreRef.current
    if (!el || !core) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (reducedMotion || coarsePointer) {
      gsap.set(el, { opacity: 0 })
      return
    }

    gsap.set(el, { xPercent: -50, yPercent: -50, x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 })
    gsap.set(core, { opacity: 0.5 })

    const moveX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'none' })
    const moveY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'none' })

    const onPointerMove = (e) => {
      moveX(e.clientX)
      moveY(e.clientY)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const selector = 'a, button, [data-cursor]'
    let hovered = false
    const onPointerOver = (e) => {
      if (e.target instanceof Element && e.target.closest(selector)) {
        if (!hovered) {
          hovered = true
          gsap.to(core, { opacity: 1, duration: 0.5, ease: 'sine.inOut', overwrite: 'auto' })
        }
      }
    }
    const onPointerOut = (e) => {
      if (!hovered) return
      const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest(selector) : null
      if (!next) {
        hovered = false
        gsap.to(core, { opacity: 0.5, duration: 0.5, ease: 'sine.inOut', overwrite: 'auto' })
      }
    }

    document.addEventListener('pointerover', onPointerOver, { passive: true })
    document.addEventListener('pointerout', onPointerOut, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('pointerout', onPointerOut)
    }
  }, [glowRef])

  // Reveal glow once hero intro completes
  useEffect(() => {
    const el = glowRef?.current
    if (!el) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (reducedMotion || coarsePointer) return
    if (visible) {
      gsap.to(el, { opacity: 1, duration: 1.2, ease: 'power1.inOut', overwrite: 'auto' })
    } else {
      gsap.set(el, { opacity: 0 })
    }
  }, [glowRef, visible])

  // Per-section [data-theme] backdrop + spotlight color transitions (matches live use-background)
  useEffect(() => {
    if (!visible) return
    const glowEl = glowRef?.current
    const bgEl = backdropRef?.current
    if (!bgEl) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches

    const base = SECTION_THEMES.indigo
    gsap.set(document.body, { background: base.fill })
    gsap.set(bgEl, { background: coarsePointer ? base.gradient : base.fill })
    if (glowEl && !coarsePointer) {
      gsap.set(glowEl, { '--bg-glow': base.spotlight })
    }

    if (reducedMotion) return

    const nodes = gsap.utils.toArray('[data-theme]')
    const entries = []
    nodes.reduce((prev, el) => {
      const key = el.getAttribute('data-theme') || 'indigo'
      const theme = SECTION_THEMES[key] || base
      const entry = {
        el,
        fill: theme.fill,
        prevFill: prev?.fill ?? base.fill,
        bg: coarsePointer ? theme.gradient : theme.fill,
        prevBg: prev?.bg ?? (coarsePointer ? base.gradient : base.fill),
        spotlight: theme.spotlight,
        prevSpotlight: prev?.spotlight ?? base.spotlight,
      }
      entries.push(entry)
      return entry
    }, null)

    const timelines = entries.map((entry) => {
      const tl = gsap.timeline({
        scrollTrigger: {
          scrub: true,
          trigger: entry.el,
          start: 'top bottom',
          end: () => {
            const offset = entry.el.offsetHeight < window.innerHeight ? window.innerHeight - entry.el.offsetHeight : 0
            return `top top+=${offset}`
          },
          invalidateOnRefresh: true,
        },
        overwrite: 'auto',
        immediateRender: false,
      })
      tl.fromTo(document.body, { background: entry.prevFill }, { background: entry.fill, immediateRender: false }, 0)
      tl.fromTo(bgEl, { background: entry.prevBg }, { background: entry.bg, immediateRender: false }, 0)
      if (glowEl && !coarsePointer) {
        tl.fromTo(
          glowEl,
          { '--bg-glow': entry.prevSpotlight },
          { '--bg-glow': entry.spotlight, immediateRender: false },
          0,
        )
      }
      return { tl, entry }
    })

    const onRefresh = () => {
      for (let i = timelines.length - 1; i >= 0; i--) {
        const { tl, entry } = timelines[i]
        if (window.scrollY > (tl.scrollTrigger?.end ?? Infinity)) {
          gsap.set(document.body, { background: entry.fill })
          gsap.set(bgEl, { background: entry.bg })
          if (glowEl && !coarsePointer) gsap.set(glowEl, { '--bg-glow': entry.spotlight })
          return
        }
      }
    }
    ScrollTrigger.addEventListener('refresh', onRefresh)

    return () => {
      ScrollTrigger.removeEventListener('refresh', onRefresh)
      timelines.forEach(({ tl }) => {
        tl.scrollTrigger?.kill()
        tl.kill()
      })
    }
  }, [visible, glowRef, backdropRef])

  return (
    <div ref={glowRef} className="cursor-glow" aria-hidden="true" data-measure="cursor-glow">
      <div ref={coreRef} className="cursor-glow-core" />
    </div>
  )
}
