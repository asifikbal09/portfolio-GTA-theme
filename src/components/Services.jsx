import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { SERVICES } from '../content.js'
import hostedMedia from '../assets/hosted-media.json'
import { buildScrubVideoRenditions } from '../lib/cloudinaryVideo.js'
import cardTallDesktopImg from '../assets/site/services/card-tall-desktop.avif'
import cardTallMobileImg from '../assets/site/services/card-tall-mobile.avif'
import cardShortImg from '../assets/site/services/card-short.avif'

const PORTRAIT_MOBILE_QUERY = '(max-width: 767.98px) and (orientation: portrait)'

// Our services video is 1.417s (34 frames @ 24fps). Playing it across 0.12..0.88 of the
// scroll range holds frame 0 while fading in and the final frame while fading out, keeping
// ~21px of scroll per frame on 1440px so scrubbing stays crisp without stepping.
const SCRUB_START = 0.12
const SCRUB_END = 0.88

function ArrowRightIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.75 9H14.25M14.25 9L9.75 4.5M14.25 9L9.75 13.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Services({ phase, cursorGlowRef }) {
  const rootRef = useRef(null)
  const videoWrapRef = useRef(null)
  const videoBoxRef = useRef(null)
  const videoElRef = useRef(null)
  const backdropRef = useRef(null)
  const cardsWrapRef = useRef(null)
  const targetTimeRef = useRef(0)
  const rafRef = useRef(0)

  const renditions = useMemo(() => buildScrubVideoRenditions(hostedMedia.services.video), [])
  const [isPortraitMobile, setIsPortraitMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(PORTRAIT_MOBILE_QUERY).matches : false,
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  )
  const [videoReady, setVideoReady] = useState(false)

  useEffect(() => {
    const mqPortrait = window.matchMedia(PORTRAIT_MOBILE_QUERY)
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPortraitChange = (e) => {
      setIsPortraitMobile(e.matches)
      setVideoReady(false)
    }
    const onMotionChange = (e) => setReducedMotion(e.matches)
    mqPortrait.addEventListener('change', onPortraitChange)
    mqMotion.addEventListener('change', onMotionChange)
    return () => {
      mqPortrait.removeEventListener('change', onPortraitChange)
      mqMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  const activeRendition = isPortraitMobile ? renditions.mobile : renditions.desktop

  // GSAP ScrollTriggers matching live Ultimate Edition section (chunk-0lhi1bnuge2j-.js)
  useEffect(() => {
    if (phase !== 'done' || reducedMotion) return

    const root = rootRef.current
    const videoWrap = videoWrapRef.current
    const videoBox = videoBoxRef.current
    const videoEl = videoElRef.current
    const backdrop = backdropRef.current
    const cardsWrap = cardsWrapRef.current
    const cursorGlow = cursorGlowRef?.current
    if (!root || !videoWrap || !videoBox || !cardsWrap) return

    const isMobile = window.matchMedia('(max-width: 767.98px)').matches

    const flushSeek = () => {
      rafRef.current = 0
      const v = videoElRef.current
      if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return
      const target = targetTimeRef.current
      if (!v.seeking && Math.abs(v.currentTime - target) > 0.012) {
        try {
          v.currentTime = target
        } catch {
          // Ignore seek before metadata is decoded
        }
      } else if (v.seeking) {
        rafRef.current = requestAnimationFrame(flushSeek)
      }
    }

    const scheduleSeek = (progress) => {
      const v = videoEl
      if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return
      const normalized = Math.max(0, Math.min(1, (progress - SCRUB_START) / (SCRUB_END - SCRUB_START)))
      // Keep slightly inside duration so the last frame stays painted (never black)
      targetTimeRef.current = Math.min(v.duration - 0.02, normalized * v.duration)
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(flushSeek)
      }
    }

    // 1. Pin video wrapper and gently scale video box 1 -> 1.1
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
          endTrigger: cardsWrap,
          end: 'top top',
          invalidateOnRefresh: true,
        },
      },
    )

    // 2. Scrub video playback progress across the pinned travel
    const scrubTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: 'top top+=25%',
        endTrigger: cardsWrap,
        end: 'top top',
        invalidateOnRefresh: true,
        onUpdate: ({ progress }) => scheduleSeek(progress),
      },
    })

    // 3. Enter reveal (autoAlpha + brightness)
    const enterTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: 'top top+=25%',
        end: '+=100%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(videoWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', duration: 100 }, 0)
    enterTl.fromTo(videoWrap, { filter: 'brightness(0.2)' }, { filter: 'brightness(1)', ease: 'power1.in', duration: 61 }, 0)

    // 4. Exit fade as the service cards glide in
    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: cardsWrap,
        start: isMobile ? 'top bottom-=40%' : 'top bottom-=20%',
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    exitTl.to(videoWrap, { opacity: 0, duration: 100, immediateRender: false }, 0)
    exitTl.fromTo(videoWrap, { filter: 'brightness(1)' }, { filter: 'brightness(0.2)', duration: 20, immediateRender: false }, 80)
    if (backdrop) {
      exitTl.to(backdrop, { opacity: 0, duration: 20, immediateRender: false }, 80)
    }

    // 5. Cursor glow handoffs
    const glowTweens = []
    if (cursorGlow) {
      glowTweens.push(
        gsap.fromTo(
          cursorGlow,
          { opacity: 0 },
          {
            opacity: 0.5,
            immediateRender: false,
            scrollTrigger: {
              scrub: true,
              trigger: cardsWrap,
              start: 'top bottom+=25%',
              end: 'top bottom',
            },
          },
        ),
      )
      glowTweens.push(
        gsap.to(cursorGlow, {
          opacity: 0,
          immediateRender: false,
          scrollTrigger: {
            scrub: true,
            trigger: cardsWrap,
            start: 'bottom center-=40%',
            end: '+=20%',
          },
        }),
      )
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      pinScaleTween.scrollTrigger?.kill()
      pinScaleTween.kill()
      scrubTl.scrollTrigger?.kill()
      scrubTl.kill()
      enterTl.scrollTrigger?.kill()
      enterTl.kill()
      exitTl.scrollTrigger?.kill()
      exitTl.kill()
      glowTweens.forEach((t) => {
        t.scrollTrigger?.kill()
        t.kill()
      })
    }
  }, [phase, reducedMotion, activeRendition.src, cursorGlowRef])

  return (
    <section ref={rootRef} className="services-root" aria-label="Services" data-measure="services-root">
      {/* Scroll-scrubbed video backdrop */}
      <div ref={videoWrapRef} className="services-video-wrap" data-measure="services-video-wrap">
        <div ref={videoBoxRef} className="services-video-box" data-measure="services-video-box">
          <img
            src={activeRendition.poster}
            alt=""
            className="services-video-poster"
            aria-hidden="true"
            decoding="async"
          />
          {!reducedMotion && (
            <video
              ref={videoElRef}
              key={activeRendition.src}
              src={activeRendition.src}
              poster={activeRendition.poster}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              className="services-video-el"
              data-ready={videoReady ? 'true' : 'false'}
              onLoadedData={() => setVideoReady(true)}
            />
          )}
        </div>
      </div>

      {/* Radial atmospheric backdrop behind cards */}
      <div className="services-backdrop-wrap" aria-hidden="true">
        <div ref={backdropRef} className="services-backdrop" data-measure="services-backdrop" />
      </div>

      {/* Two service cards: tall card ("Code Rescue") + wide card ("Full-Stack Builds") */}
      <div ref={cardsWrapRef} className="page-grid services-cards-wrap" data-measure="services-cards-wrap">
        {/* Card 1: Code Rescue (tall 37/20 desktop, stacked portrait mobile) */}
        <a
          href={SERVICES.tallCard.href}
          className="promo-card promo-card-wide promo-card-align-right promo-card-valign-center promo-card-aspect-tall services-tall-card"
          data-measure="services-tall-card"
        >
          <div className="promo-card-content promo-card-content-right promo-card-gap-lg" data-measure="services-tall-content">
            <h3 className="promo-card-title services-tall-title" data-measure="services-tall-title">
              {SERVICES.tallCard.title}
            </h3>
            <p className="promo-card-text services-tall-text" data-measure="services-tall-text">
              {SERVICES.tallCard.text}
            </p>
            <span className="card-pill card-pill-peach" data-measure="services-tall-cta">
              {SERVICES.tallCard.cta}
              <ArrowRightIcon className="card-pill-icon" />
            </span>
          </div>
          <picture className="promo-card-media promo-card-mask-right">
            <source media={PORTRAIT_MOBILE_QUERY} srcSet={cardTallMobileImg} />
            <img src={cardTallDesktopImg} alt="" className="promo-card-img" decoding="async" />
          </picture>
        </a>

        {/* Card 2: Full-Stack Builds (wide 5/2 desktop, 7/3 phone landscape, stacked portrait mobile) */}
        <a
          href={SERVICES.wideCard.href}
          className="promo-card promo-card-wide promo-card-align-right promo-card-aspect-wide services-wide-card"
          data-measure="services-wide-card"
        >
          <div className="promo-card-content promo-card-content-right promo-card-gap-sm" data-measure="services-wide-content">
            <span className="promo-card-eyebrow services-wide-eyebrow" data-measure="services-wide-eyebrow">
              {SERVICES.wideCard.eyebrow}
            </span>
            <h3 className="promo-card-title services-wide-title" data-measure="services-wide-title">
              {SERVICES.wideCard.title[0]}
              <br />
              {SERVICES.wideCard.title[1]}
            </h3>
            <p className="promo-card-text services-wide-text" data-measure="services-wide-text">
              {SERVICES.wideCard.text}
            </p>
            <span className="card-pill card-pill-lime" data-measure="services-wide-cta">
              {SERVICES.wideCard.cta}
              <ArrowRightIcon className="card-pill-icon" />
            </span>
          </div>
          <picture className="promo-card-media promo-card-media-top-wide promo-card-mask-right">
            <img src={cardShortImg} alt="" className="promo-card-img" decoding="async" />
          </picture>
        </a>
      </div>
    </section>
  )
}
