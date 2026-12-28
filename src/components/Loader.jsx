import { useEffect, useRef } from 'react'
import loaderLogoUrl from '../assets/brand/loader-logo.svg'

// Full-screen loader using our loader-logo.svg as the masked sheen shape,
// matching rockstargames.com/VI's 2.15s pulse + diagonal sweep and smooth fade-out.
export default function Loader({ active, fading, onDone }) {
  const overlayRef = useRef(null)
  const logoRef = useRef(null)

  useEffect(() => {
    if (!fading) return
    const overlay = overlayRef.current
    const logo = logoRef.current
    if (!overlay || !logo) {
      onDone?.()
      return
    }

    let cancelled = false

    // Pause CSS pulse animations cleanly before fading out
    const running = logo.getAnimations({ subtree: true }) ?? []
    running.forEach((a) => a.pause())

    // Fade logo and overlay out swiftly as the intro begins behind it so the flying shards are never obscured
    const logoAnim = logo.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 400,
      easing: 'cubic-bezier(0.2, 0, 0.8, 1)',
      fill: 'forwards',
    })

    const overlayAnim = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: 100,
      duration: 500,
      easing: 'cubic-bezier(0.4, 0, 0.8, 1)',
      fill: 'forwards',
    })

    Promise.all([logoAnim.finished, overlayAnim.finished])
      .then(() => {
        if (!cancelled) onDone?.()
      })
      .catch(() => {})

    return () => {
      cancelled = true
      logoAnim.cancel()
      overlayAnim.cancel()
    }
  }, [fading, onDone])

  if (!active) return null

  const maskStyle = {
    WebkitMaskImage: `url(${loaderLogoUrl})`,
    maskImage: `url(${loaderLogoUrl})`,
  }

  return (
    <div
      ref={overlayRef}
      className="loader-overlay"
      data-loading={fading ? 'false' : 'true'}
      role="status"
      aria-label="Loading"
      data-measure="loader"
    >
      <div ref={logoRef} className="loader-logo-wrap" aria-hidden="true">
        <div className="loader-glow" style={maskStyle} />
        <div className="loader-shape" style={maskStyle} />
      </div>
    </div>
  )
}
