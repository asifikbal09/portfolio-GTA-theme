import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HERO } from '../content.js'
import { playHeroIntro } from '../heroIntro.js'
import desktopPoster from '../assets/site/hero/desktop/poster.avif'
import desktopPosterLogo from '../assets/site/hero/desktop/poster-logo.avif'
import mobilePoster from '../assets/site/hero/mobile/poster.avif'
import mobilePosterLogo from '../assets/site/hero/mobile/poster-logo.avif'

const PORTRAIT_MEDIA = '(max-aspect-ratio: 1 / 1)'

function ScrollChevron({ chevronRef }) {
  return (
    <svg
      ref={chevronRef}
      className="hero-chevron"
      data-measure="hero-chevron"
      width="34"
      height="14"
      viewBox="0 0 34 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 2.5L17 11.2L31 2.5"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Hero({ phase, introAssets, navRef, ctaWrapRef, onCtaVisibleChange, onIntroComplete }) {
  const rootRef = useRef(null)
  const innerRef = useRef(null)
  const stackRef = useRef(null)
  const posterBoxRef = useRef(null)
  const canvasRef = useRef(null)
  const posterPicRef = useRef(null)
  const logoPicRef = useRef(null)
  const mobileTopRef = useRef(null)
  const bottomRef = useRef(null)
  const desktopTitleRef = useRef(null)
  const desktopSubRef = useRef(null)
  const desktopBtnLgRef = useRef(null)
  const desktopBtnSmRef = useRef(null)
  const desktopTagsRef = useRef(null)
  const mobileTagsRef = useRef(null)
  const mobileBtnRef = useRef(null)
  const disclaimerRef = useRef(null)
  const chevronRef = useRef(null)

  const [tag1, tag2, tag3] = HERO.techTags

  // Keep hero elements in their pre-intro hidden state while loader is visible,
  // then run the GSAP canvas intro when phase transitions to 'intro'.
  useEffect(() => {
    const posterLayers = [posterPicRef.current, logoPicRef.current]
    const primaryUiEls = [desktopTitleRef.current, desktopBtnLgRef.current, desktopBtnSmRef.current, mobileBtnRef.current]
    const secondaryUiEls = [
      navRef?.current,
      mobileTopRef.current,
      desktopSubRef.current,
      desktopTagsRef.current,
      mobileTagsRef.current,
      disclaimerRef.current,
    ]

    if (phase === 'loading') {
      if (posterBoxRef.current) posterBoxRef.current.dataset.introDone = 'false'
      gsap.set([...posterLayers, ...primaryUiEls, ...secondaryUiEls, chevronRef.current].filter(Boolean), {
        autoAlpha: 0,
      })
      return
    }

    if (phase === 'done') {
      if (posterBoxRef.current) posterBoxRef.current.dataset.introDone = 'true'
      gsap.set(
        [stackRef.current, ...posterLayers, ...primaryUiEls, ...secondaryUiEls, chevronRef.current].filter(Boolean),
        { clearProps: 'opacity,visibility,transform' },
      )
      if (canvasRef.current) gsap.set(canvasRef.current, { opacity: 0 })
      return
    }

    if (phase === 'intro' && introAssets && canvasRef.current && posterBoxRef.current && stackRef.current) {
      const cleanup = playHeroIntro({
        canvas: canvasRef.current,
        posterBox: posterBoxRef.current,
        stackEl: stackRef.current,
        posterLayers,
        primaryUiEls,
        secondaryUiEls,
        chevronEl: chevronRef.current,
        layerSpecs: introAssets.layerSpecs,
        layerImages: introAssets.layerImages,
        onComplete: onIntroComplete,
      })

      // If viewport resizes/rotates mid-intro, settle cleanly to final static state
      const onResize = () => {
        cleanup()
        onIntroComplete?.()
      }
      window.addEventListener('resize', onResize, { once: true })

      return () => {
        window.removeEventListener('resize', onResize)
        cleanup()
      }
    }
  }, [phase, introAssets, navRef, onIntroComplete])

  // Scroll-exit timeline + navbar CTA pill reveal once the intro has finished.
  // Matches live chunk-0lhi1bnuge2j-.js: pins hero without pinSpacing while shrinking
  // (1 -> 0.9 desktop, 0.85 mobile), fading chevron (0..40), poster + bottom bar + mobile top
  // (50..120), and logo slower (50..180); reveals navbar CTA at heroInner top-=40%.
  useEffect(() => {
    if (phase !== 'done') return
    const root = rootRef.current
    const inner = innerRef.current
    const poster = posterPicRef.current
    const logo = logoPicRef.current
    const mobileTop = mobileTopRef.current
    const bottom = bottomRef.current
    const disclaimer = disclaimerRef.current
    const chevron = chevronRef.current
    const navCta = ctaWrapRef?.current
    if (!root || !inner || !poster || !logo || !bottom) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.matchMedia('(max-width: 767.98px)').matches

    let exitTl = null
    if (!reducedMotion) {
      exitTl = gsap.timeline({
        paused: true,
        defaults: { duration: 100, ease: 'none' },
        scrollTrigger: {
          trigger: root,
          pin: true,
          pinSpacing: false,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      if (chevron) {
        exitTl.fromTo(chevron, { autoAlpha: 1 }, { autoAlpha: 0, duration: 40, ease: 'circ.out' }, 0)
      }
      exitTl.fromTo(root, { scale: 1 }, { scale: isMobile ? 0.85 : 0.9 }, 0)
      exitTl.fromTo(
        [bottom, mobileTop, poster, disclaimer].filter(Boolean),
        { autoAlpha: 1 },
        { autoAlpha: 0, duration: 70, ease: 'power3.out' },
        50,
      )
      exitTl.fromTo([root, inner], { pointerEvents: 'auto' }, { pointerEvents: 'none', duration: 0 }, 50)
      exitTl.fromTo(logo, { autoAlpha: 1 }, { autoAlpha: 0, duration: 130, ease: 'power3.out' }, 50)
    }

    let ctaTrigger = null
    if (navCta) {
      if (reducedMotion) {
        gsap.set(navCta, { clearProps: 'opacity,visibility' })
        ctaTrigger = ScrollTrigger.create({
          trigger: inner,
          start: 'bottom+=10% top',
          onEnter: () => onCtaVisibleChange?.(true),
          onLeaveBack: () => onCtaVisibleChange?.(false),
        })
      } else {
        gsap.set(navCta, { autoAlpha: 0 })
        const ctaTween = gsap.fromTo(
          navCta,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.3,
            ease: 'power2.inOut',
            paused: true,
          },
        )
        ctaTrigger = ScrollTrigger.create({
          trigger: inner,
          start: 'top top-=40%',
          onEnter: () => {
            onCtaVisibleChange?.(true)
            ctaTween.play()
          },
          onLeaveBack: () => {
            onCtaVisibleChange?.(false)
            ctaTween.reverse()
          },
        })
        return () => {
          exitTl?.scrollTrigger?.kill()
          exitTl?.kill()
          ctaTrigger?.kill()
          ctaTween.kill()
        }
      }
    }

    return () => {
      exitTl?.scrollTrigger?.kill()
      exitTl?.kill()
      ctaTrigger?.kill()
    }
  }, [phase, ctaWrapRef, onCtaVisibleChange])

  return (
    <section
      ref={rootRef}
      id="top"
      className="page-grid hero-section"
      aria-label={HERO.posterAlt}
      data-phase={phase}
      data-theme="indigo"
      data-measure="hero"
    >
      <h1 className="sr-only">{HERO.posterAlt}</h1>

      <div ref={innerRef} className="hero-inner" data-measure="hero-inner">
        <div ref={stackRef} className="hero-stack" data-measure="hero-stack">
          {/* Mobile portrait tagline above poster */}
          <div ref={mobileTopRef} className="hero-mobile-top" data-measure="hero-mobile-top">
            <div className="hero-tagline-group">
              <p className="hero-tagline-primary" data-measure="hero-mobile-title">
                {HERO.tagline.primary}
              </p>
              <p className="hero-tagline-secondary" data-measure="hero-mobile-sub">
                {HERO.tagline.secondary}
              </p>
            </div>
          </div>

          {/* Intro canvas + final static poster & logo layers */}
          <div
            ref={posterBoxRef}
            className="hero-poster-box"
            role="img"
            aria-label={HERO.posterAlt}
            data-intro-done={phase === 'done' ? 'true' : 'false'}
            data-measure="hero-poster-box"
          >
            <canvas ref={canvasRef} className="hero-intro-canvas" aria-hidden="true" data-measure="hero-canvas" />

            <picture ref={posterPicRef} className="hero-poster-layer hero-poster-backdrop">
              <source media={PORTRAIT_MEDIA} srcSet={mobilePoster} />
              <img
                src={desktopPoster}
                alt=""
                className="hero-poster-img"
                decoding="async"
                fetchPriority="high"
                data-measure="hero-poster-img"
              />
            </picture>
            <picture ref={logoPicRef} className="hero-poster-layer">
              <source media={PORTRAIT_MEDIA} srcSet={mobilePosterLogo} />
              <img
                src={desktopPosterLogo}
                alt=""
                className="hero-poster-img"
                decoding="async"
                fetchPriority="high"
                data-measure="hero-logo-img"
              />
            </picture>
          </div>

          {/* Bottom bar: 3-column desktop/landscape bar + stacked mobile portrait bar */}
          <div ref={bottomRef} className="hero-bottom" data-measure="hero-bottom">
            <div className="hero-desktop-bar" data-measure="hero-desktop-bar">
              <div className="hero-tagline-group">
                <p ref={desktopTitleRef} className="hero-tagline-primary" data-measure="hero-desktop-title">
                  {HERO.tagline.primary}
                </p>
                <p ref={desktopSubRef} className="hero-tagline-secondary" data-measure="hero-desktop-sub">
                  {HERO.tagline.secondary}
                </p>
              </div>

              <a
                ref={desktopBtnLgRef}
                href={HERO.cta.href}
                className="hero-cta-btn hero-cta-lg"
                data-measure="hero-desktop-btn-lg"
              >
                {HERO.cta.label}
              </a>
              <a
                ref={desktopBtnSmRef}
                href={HERO.cta.href}
                className="hero-cta-btn hero-cta-sm"
                data-measure="hero-desktop-btn-sm"
              >
                {HERO.cta.label}
              </a>

              <div
                ref={desktopTagsRef}
                className="hero-tags-desktop"
                aria-label="Core stack"
                data-measure="hero-desktop-tags"
              >
                <div className="hero-tags-row">
                  <span className="hero-tag-item">{tag1}</span>
                  <span className="hero-tag-dot" aria-hidden="true" />
                  <span className="hero-tag-item">{tag2}</span>
                </div>
                <div className="hero-tags-row">
                  <span className="hero-tag-item">{tag3}</span>
                </div>
              </div>
            </div>

            <div className="hero-mobile-bar" data-measure="hero-mobile-bar">
              <div
                ref={mobileTagsRef}
                className="hero-tags-mobile"
                aria-label="Core stack"
                data-measure="hero-mobile-tags"
              >
                <span className="hero-tag-item">{tag1}</span>
                <span className="hero-tag-dot" aria-hidden="true" />
                <span className="hero-tag-item">{tag2}</span>
                <span className="hero-tag-dot" aria-hidden="true" />
                <span className="hero-tag-item">{tag3}</span>
              </div>

              <a
                ref={mobileBtnRef}
                href={HERO.cta.href}
                className="hero-cta-btn hero-cta-md"
                data-measure="hero-mobile-btn"
              >
                {HERO.cta.label}
              </a>
            </div>
          </div>
        </div>

        <p ref={disclaimerRef} className="hero-disclaimer" data-measure="hero-disclaimer">
          {HERO.disclaimer}
        </p>
      </div>

      <ScrollChevron chevronRef={chevronRef} />
      <span className="sr-only">{HERO.scrollLabel}</span>
    </section>
  )
}
