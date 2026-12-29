import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { SERVICES } from '../content.js'
import hostedMedia from '../assets/hosted-media.json'
import { buildScrubVideoRenditions } from '../lib/cloudinaryVideo.js'
import { useScrubVideo } from '../lib/useScrubVideo.js'
import PromoCard from './PromoCard.jsx'
import cardTallDesktopImg from '../assets/site/services/card-tall-desktop.avif'
import cardTallMobileImg from '../assets/site/services/card-tall-mobile.avif'
import cardShortImg from '../assets/site/services/card-short.avif'

const PORTRAIT_MOBILE_QUERY = '(max-width: 767.98px) and (orientation: portrait)'

// Our services video is 1.417s (34 frames @ 24fps). Playing it across 0.12..0.88 of the
// scroll range holds frame 0 while fading in and the final frame while fading out.
const SCRUB_START = 0.12
const SCRUB_END = 0.88

export default function Services({ phase, cursorGlowRef }) {
  const rootRef = useRef(null)
  const videoWrapRef = useRef(null)
  const videoBoxRef = useRef(null)
  const videoElRef = useRef(null)
  const backdropRef = useRef(null)
  const cardsWrapRef = useRef(null)

  // Every frame is a keyframe (ki_0.04, ~2.4MB desktop / ~1.5MB mobile) + Blob-backed for zero-stall scrubbing
  const renditions = useMemo(
    () => buildScrubVideoRenditions(hostedMedia.services.video, { keyframeInterval: '0.04' }),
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

  // GSAP ScrollTriggers matching live Ultimate Edition section (chunk-0lhi1bnuge2j-.js)
  useEffect(() => {
    if (phase !== 'done' || reducedMotion) return

    const root = rootRef.current
    const videoWrap = videoWrapRef.current
    const videoBox = videoBoxRef.current
    const backdrop = backdropRef.current
    const cardsWrap = cardsWrapRef.current
    const cursorGlow = cursorGlowRef?.current
    if (!root || !videoWrap || !videoBox || !cardsWrap) return

    const isMobile = window.matchMedia('(max-width: 767.98px)').matches

    // videoWrap has margin-top: -65lvh inside the CSS grid, so its natural top is 65% of 100vh above root's top.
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
          start: () => `top-=${Math.round(window.innerHeight * 0.65)} top`,
          endTrigger: cardsWrap,
          end: 'top top',
          invalidateOnRefresh: true,
        },
      },
    )

    const scrubTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: () => `top-=${Math.round(window.innerHeight * 0.65)} top+=25%`,
        endTrigger: cardsWrap,
        end: 'top top',
        invalidateOnRefresh: true,
        onUpdate: ({ progress }) => scheduleSeek(progress),
      },
    })

    const enterTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: () => `top-=${Math.round(window.innerHeight * 0.65)} top+=25%`,
        end: '+=100%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(videoWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', duration: 100 }, 0)
    enterTl.fromTo(videoWrap, { filter: 'brightness(0.2)' }, { filter: 'brightness(1)', ease: 'power1.in', duration: 61 }, 0)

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

    const glowTweens = []
    if (cursorGlow) {
      glowTweens.push(
        gsap.fromTo(
          cursorGlow,
          { opacity: 0 },
          {
            opacity: 1,
            immediateRender: false,
            scrollTrigger: {
              scrub: true,
              trigger: cardsWrap,
              start: 'top bottom+=25%',
              end: 'top bottom',
              invalidateOnRefresh: true,
            },
          },
        ),
      )
      glowTweens.push(
        gsap.fromTo(
          cursorGlow,
          { opacity: 1 },
          {
            opacity: 0,
            immediateRender: false,
            scrollTrigger: {
              scrub: true,
              trigger: cardsWrap,
              start: 'bottom center-=40%',
              end: '+=20%',
              invalidateOnRefresh: true,
            },
          },
        ),
      )
    }

    return () => {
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
  }, [phase, reducedMotion, scheduleSeek, cursorGlowRef])

  return (
    <section ref={rootRef} className="services-root" aria-label="Services" data-theme="services" data-measure="services-root">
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
              key={videoSrc || activeRendition.src}
              src={videoSrc || undefined}
              poster={activeRendition.poster}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              className="services-video-el"
              data-ready={videoReady ? 'true' : 'false'}
            />
          )}
        </div>
      </div>

      <div className="services-backdrop-wrap" aria-hidden="true">
        <div ref={backdropRef} className="services-backdrop" data-measure="services-backdrop" />
      </div>

      <div
        ref={cardsWrapRef}
        className="page-grid services-cards-wrap"
        data-theme="indigo"
        data-measure="services-cards-wrap"
      >
        <PromoCard
          href={SERVICES.tallCard.href}
          aspect="tall"
          align="right"
          valign="center"
          gap="lg"
          cardBg="#4b2f54"
          title={SERVICES.tallCard.title}
          titleSize="tall"
          text={SERVICES.tallCard.text}
          textClass="services-tall-text"
          cta={SERVICES.tallCard.cta}
          pillTone="peach"
          image={cardTallDesktopImg}
          mobileImage={cardTallMobileImg}
          className="services-tall-card"
          measurePrefix="services-tall"
          cardMeasure="services-tall-card"
        />

        <PromoCard
          href={SERVICES.wideCard.href}
          aspect="wide"
          align="right"
          gap="sm"
          cardBg="#243152"
          eyebrow={SERVICES.wideCard.eyebrow}
          eyebrowColor="#b8f0ea"
          title={SERVICES.wideCard.title}
          titleSize="md"
          text={SERVICES.wideCard.text}
          textClass="services-wide-text"
          cta={SERVICES.wideCard.cta}
          pillTone="lime"
          image={cardShortImg}
          mediaPosition="top-wide"
          className="services-wide-card"
          measurePrefix="services-wide"
          cardMeasure="services-wide-card"
        />
      </div>
    </section>
  )
}
