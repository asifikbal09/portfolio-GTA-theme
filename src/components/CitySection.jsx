import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { CITY } from '../content.js'
import hostedMedia from '../assets/hosted-media.json'
import { buildScrubVideoRenditions } from '../lib/cloudinaryVideo.js'
import { useScrubVideo } from '../lib/useScrubVideo.js'

const PORTRAIT_MOBILE_QUERY = '(max-width: 767.98px) and (orientation: portrait)'

// City video is 6.2s (149 frames @ 24fps) — plenty of frames for 250lvh of pinned scroll.
// Hold 2% at either end so frame 0 / final frame settle cleanly.
const SCRUB_START = 0.02
const SCRUB_END = 0.98

export default function CitySection({ phase, cursorGlowRef }) {
  const rootRef = useRef(null)
  const videoWrapRef = useRef(null)
  const videoBoxRef = useRef(null)
  const videoElRef = useRef(null)
  const contentRef = useRef(null)

  // Keyframe every 2 frames (ki_0.08) + Blob-backed in memory for smooth zero-stall scrubbing
  const renditions = useMemo(
    () => buildScrubVideoRenditions(hostedMedia.city.video, { keyframeInterval: '0.08' }),
    [],
  )
  const [isPortraitMobile, setIsPortraitMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(PORTRAIT_MOBILE_QUERY).matches : false,
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  )

  useEffect(() => {
    const mqPortrait = window.matchMedia(PORTRAIT_MOBILE_QUERY)
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPortraitChange = (e) => setIsPortraitMobile(e.matches)
    const onMotionChange = (e) => setReducedMotion(e.matches)
    mqPortrait.addEventListener('change', onPortraitChange)
    mqMotion.addEventListener('change', onMotionChange)
    return () => {
      mqPortrait.removeEventListener('change', onPortraitChange)
      mqMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  const activeRendition = isPortraitMobile ? renditions.mobile : renditions.desktop
  const { videoSrc, ready: videoReady, scheduleSeek } = useScrubVideo(videoElRef, activeRendition.src, {
    enabled: !reducedMotion,
    scrubStart: SCRUB_START,
    scrubEnd: SCRUB_END,
  })

  // GSAP ScrollTriggers matching live Vice City section (chunk-0lhi1bnuge2j-.js :: n5j5p6)
  useEffect(() => {
    if (phase !== 'done' || reducedMotion) return

    const root = rootRef.current
    const videoWrap = videoWrapRef.current
    const videoBox = videoBoxRef.current
    const content = contentRef.current
    const cursorGlow = cursorGlowRef?.current
    if (!root || !videoWrap || !videoBox || !content) return

    const isMobile = window.matchMedia('(max-width: 767.98px)').matches

    // 1. Pin video wrapper & gently zoom 1 -> 1.1
    const pinScaleTween = gsap.fromTo(
      videoBox,
      { scale: 1 },
      {
        scale: 1.1,
        ease: 'none',
        scrollTrigger: {
          scrub: true,
          pinSpacing: false,
          pin: videoWrap,
          trigger: root,
          start: 'top top',
          endTrigger: content,
          end: 'top top',
          invalidateOnRefresh: true,
        },
      },
    )

    // 2. Scrub city video across pinned travel
    const scrubTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: 'top top',
        endTrigger: content,
        end: 'top top',
        invalidateOnRefresh: true,
        onUpdate: ({ progress }) => scheduleSeek(progress),
      },
    })

    // 3. Enter fade
    const enterTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: 'top top',
        end: isMobile ? '+=100%' : '+=150%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(videoWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', duration: 100 }, 0)

    // 4. Radial mask & fade exit as Dhaka bio glides in
    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none', immediateRender: false },
      scrollTrigger: {
        scrub: true,
        trigger: content,
        start: isMobile ? 'top-=150% bottom' : 'top-=90% bottom',
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    const maskFrom = `radial-gradient(${isMobile ? '250%' : '150%'} 150% at 50% 50%, rgba(0, 0, 0, 1) 100%, rgba(0, 0, 0, 0.5) 150%)`
    const maskTo = `radial-gradient(${isMobile ? '200%' : '100%'} 100% at 50% ${isMobile ? '-40%' : '-50%'}, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 0.25) 90%)`
    exitTl.fromTo(
      videoWrap,
      { maskImage: maskFrom, webkitMaskImage: maskFrom },
      { maskImage: maskTo, webkitMaskImage: maskTo, ease: 'power1.out' },
      0,
    )
    exitTl.to(videoWrap, { autoAlpha: 0, duration: 50 }, 50)

    // 5. Cursor glow returns for bio & cards below
    const glowTween = cursorGlow
      ? gsap.fromTo(
          cursorGlow,
          { opacity: 0 },
          {
            opacity: 1,
            immediateRender: false,
            scrollTrigger: {
              scrub: true,
              trigger: content,
              start: 'top bottom',
              end: '+=30%',
              invalidateOnRefresh: true,
            },
          },
        )
      : null

    // 6. Signature scroll-driven 3-stop gradient on Dhaka heading + bio text
    const gradTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: content,
        start: 'top bottom',
        end: 'bottom top',
        invalidateOnRefresh: true,
      },
    })
    gradTl.fromTo(
      content,
      { backgroundImage: 'linear-gradient(0deg, #99743d -10%, #ad4556 90%)', filter: 'brightness(0.8)' },
      { backgroundImage: 'linear-gradient(0deg, #FEC497 10%, #E9639B 100%)', filter: 'brightness(1)', duration: 50 },
      0,
    )
    gradTl.fromTo(
      content,
      { backgroundImage: 'linear-gradient(0deg, #FEC497 10%, #E9639B 100%)' },
      { backgroundImage: 'linear-gradient(0deg, #99C7FE 30%, #D263E9 110%)', duration: 50 },
      50,
    )

    return () => {
      pinScaleTween.scrollTrigger?.kill()
      pinScaleTween.kill()
      scrubTl.scrollTrigger?.kill()
      scrubTl.kill()
      enterTl.scrollTrigger?.kill()
      enterTl.kill()
      exitTl.scrollTrigger?.kill()
      exitTl.kill()
      glowTween?.scrollTrigger?.kill()
      glowTween?.kill()
      gradTl.scrollTrigger?.kill()
      gradTl.kill()
    }
  }, [phase, reducedMotion, scheduleSeek, cursorGlowRef])

  return (
    <section ref={rootRef} className="city-root" aria-label={CITY.title} data-theme="indigo" data-measure="city-root">
      <div ref={videoWrapRef} className="city-video-wrap" data-measure="city-video-wrap">
        <div ref={videoBoxRef} className="city-video-box" data-measure="city-video-box">
          <img
            src={activeRendition.poster}
            alt=""
            className="city-video-poster"
            aria-hidden="true"
            decoding="async"
          />
          {!reducedMotion && (
            <video
              ref={videoElRef}
              key={videoSrc || activeRendition.src}
              src={videoSrc || undefined}
              poster={activeRendition.poster}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              className="city-video-el"
              data-ready={videoReady ? 'true' : 'false'}
            />
          )}
        </div>
      </div>

      <div ref={contentRef} className="page-grid city-content" data-measure="city-content">
        <h2 className="city-title" data-measure="city-title">
          {CITY.title}
        </h2>
        <p className="city-bio" data-measure="city-bio">
          {CITY.bio}
        </p>
      </div>
    </section>
  )
}
