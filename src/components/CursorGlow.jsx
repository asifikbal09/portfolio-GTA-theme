import { useEffect } from 'react'
import gsap from 'gsap'

// Pointer-tracking soft light behind the page matching live ._1637kzg7.
// Tracks pointer with GSAP quickTo (0.4s linear) and brightens to opacity 1
// when hovering interactive elements (a, button, [data-cursor]).
// Hidden on coarse pointers via CSS and disabled under prefers-reduced-motion.
export default function CursorGlow({ glowRef, visible }) {
  useEffect(() => {
    const el = glowRef?.current
    if (!el) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (reducedMotion || coarsePointer) {
      gsap.set(el, { opacity: 0 })
      return
    }

    gsap.set(el, { xPercent: -50, yPercent: -50 })
    const moveX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'none' })
    const moveY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'none' })

    const onPointerMove = (e) => {
      moveX(e.clientX)
      moveY(e.clientY)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    // Delegate hover brighten across links/buttons without re-binding on every render
    const selector = 'a, button, [data-cursor]'
    let hovered = false
    const onPointerOver = (e) => {
      if (e.target instanceof Element && e.target.closest(selector)) {
        if (!hovered) {
          hovered = true
          // Only brighten if glow is currently active (not faded out by a full-bleed scene)
          if (parseFloat(getComputedStyle(el).opacity) > 0.05) {
            gsap.to(el, { opacity: 1, duration: 0.5, ease: 'sine.inOut', overwrite: 'auto' })
          }
        }
      }
    }
    const onPointerOut = (e) => {
      if (!hovered) return
      const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest(selector) : null
      if (!next) {
        hovered = false
        if (parseFloat(getComputedStyle(el).opacity) > 0.05) {
          gsap.to(el, { opacity: 0.5, duration: 0.5, ease: 'sine.inOut', overwrite: 'auto' })
        }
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

  useEffect(() => {
    const el = glowRef?.current
    if (!el) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (reducedMotion || coarsePointer) return
    if (visible) {
      gsap.to(el, { opacity: 0.5, duration: 1.2, ease: 'power1.inOut', overwrite: 'auto' })
    } else {
      gsap.set(el, { opacity: 0 })
    }
  }, [glowRef, visible])

  return <div ref={glowRef} className="cursor-glow" aria-hidden="true" data-measure="cursor-glow" />
}
