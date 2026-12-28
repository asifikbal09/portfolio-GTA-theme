import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { MEET_THE_DEVELOPER } from '../content.js'
import sceneImg from '../assets/site/meet-the-developer/scene.avif'
import featuredDesktopImg from '../assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobileImg from '../assets/site/meet-the-developer/featured-mobile.avif'
import card1Img from '../assets/site/meet-the-developer/card-1.avif'
import card2Img from '../assets/site/meet-the-developer/card-2.avif'
import card3Img from '../assets/site/meet-the-developer/card-3.avif'

const PROJECT_IMAGES = [card1Img, card2Img, card3Img]
const PROJECT_BGS = ['#252644', '#21254c', '#31223e']

function PlayHollowIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="4" opacity="0.28" />
      <path d="M41 34.5L67 50L41 65.5V34.5Z" fill="currentColor" />
    </svg>
  )
}

function PlaySmallIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 3.5L14.5 9L5 14.5V3.5Z" fill="currentColor" />
    </svg>
  )
}

export default function MeetTheDeveloper({ phase, cursorGlowRef }) {
  const rootRef = useRef(null)
  const sceneRef = useRef(null)
  const bgWrapRef = useRef(null)
  const bgPicRef = useRef(null)
  const contentRef = useRef(null)
  const textRef = useRef(null)
  const playBtnRef = useRef(null)
  const cardsWrapRef = useRef(null)
  const trackRef = useRef(null)
  const [activeSlide, setActiveSlide] = useState(0)

  // GSAP ScrollTriggers matching live Launch Trailer section (chunk-0lhi1bnuge2j-.js)
  useEffect(() => {
    if (phase !== 'done') return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const root = rootRef.current
    const scene = sceneRef.current
    const bgWrap = bgWrapRef.current
    const bgPic = bgPicRef.current
    const content = contentRef.current
    const text = textRef.current
    const playBtn = playBtnRef.current
    const cardsWrap = cardsWrapRef.current
    const cursorGlow = cursorGlowRef?.current
    if (!root || !scene || !bgWrap || !bgPic || !content || !text || !playBtn || !cardsWrap) return

    const pinTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        pinSpacing: false,
        pin: scene,
        trigger: root,
        start: 'top top',
        endTrigger: cardsWrap,
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    pinTl.fromTo(bgPic, { scale: 1.2 }, { scale: 1 }, 0)
    pinTl.fromTo(content, { scale: 1.05 }, { scale: 0.9 }, 0)

    const enterTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: root,
        start: 'top top',
        end: '+=100%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(bgWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in' }, 0)
    enterTl.fromTo(bgWrap, { filter: 'brightness(0.2)' }, { filter: 'brightness(1)', ease: 'power1.in', duration: 61 }, 0)
    enterTl.fromTo(playBtn, { opacity: 0, pointerEvents: 'none' }, { opacity: 1, pointerEvents: 'all', duration: 40, ease: 'sine.in' }, 70)
    enterTl.fromTo(text, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', duration: 70 }, 30)
    if (cursorGlow) {
      enterTl.fromTo(cursorGlow, { opacity: 0.5 }, { opacity: 0, duration: 61, immediateRender: false }, 0)
    }

    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: cardsWrap,
        start: 'top bottom',
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    exitTl.to(playBtn, { opacity: 0, pointerEvents: 'none', duration: 60, ease: 'sine.out' }, 10)
    exitTl.to(bgWrap, { autoAlpha: 0, duration: 80, immediateRender: false }, 0)
    exitTl.to(text, { opacity: 0, immediateRender: false }, 0)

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
      pinTl.scrollTrigger?.kill()
      pinTl.kill()
      enterTl.scrollTrigger?.kill()
      enterTl.kill()
      exitTl.scrollTrigger?.kill()
      exitTl.kill()
      glowTweens.forEach((t) => {
        t.scrollTrigger?.kill()
        t.kill()
      })
    }
  }, [phase, cursorGlowRef])

  // Keep mobile/tablet carousel dots synced with scroll position
  const handleTrackScroll = () => {
    const el = trackRef.current
    if (!el || !el.firstElementChild) return
    const cardW = el.firstElementChild.getBoundingClientRect().width
    if (cardW > 0) {
      const idx = Math.round(el.scrollLeft / cardW)
      setActiveSlide(Math.max(0, Math.min(MEET_THE_DEVELOPER.projects.length - 1, idx)))
    }
  }

  const scrollToSlide = (idx) => {
    const el = trackRef.current
    if (!el || !el.children[idx]) return
    el.scrollTo({ left: el.children[idx].offsetLeft, behavior: 'smooth' })
  }

  return (
    <section ref={rootRef} className="meet-root" aria-label={MEET_THE_DEVELOPER.scene.title} data-measure="meet-root">
      {/* Pinned full-viewport intro scene */}
      <div ref={sceneRef} className="meet-scene" data-measure="meet-scene">
        <div ref={contentRef} className="meet-scene-content" data-measure="meet-scene-content">
          <div ref={textRef} className="meet-scene-text" data-measure="meet-scene-text">
            <p className="meet-scene-eyebrow" data-measure="meet-scene-eyebrow">
              {MEET_THE_DEVELOPER.scene.eyebrow}
            </p>
            <h2 className="meet-scene-title" data-measure="meet-scene-title">
              {MEET_THE_DEVELOPER.scene.title}
            </h2>
          </div>

          <a
            ref={playBtnRef}
            href={MEET_THE_DEVELOPER.scene.href}
            className="meet-scene-play"
            aria-label={`${MEET_THE_DEVELOPER.scene.actionLabel} ${MEET_THE_DEVELOPER.scene.title}`}
            data-measure="meet-scene-play"
          >
            <PlayHollowIcon className="meet-scene-play-icon" />
          </a>
        </div>

        <div ref={bgWrapRef} className="meet-scene-bg-wrap" data-measure="meet-scene-bg-wrap">
          <picture ref={bgPicRef} className="meet-scene-picture">
            <img src={sceneImg} alt="" className="meet-scene-img" decoding="async" />
          </picture>
        </div>
      </div>

      {/* Cards section: wide featured card + 3 project cards */}
      <div ref={cardsWrapRef} className="page-grid meet-cards-wrap" data-measure="meet-cards-wrap">
        {/* Mobile featured card (< 768px) */}
        <a
          href={MEET_THE_DEVELOPER.featured.href}
          className="promo-card promo-card-wide promo-card-align-center promo-card-aspect-tall promo-card-ride-along meet-featured-mobile"
          data-measure="meet-featured-mobile"
        >
          <div className="promo-card-content promo-card-content-center promo-card-gap-lg">
            <span className="promo-card-eyebrow promo-card-eyebrow-lg">{MEET_THE_DEVELOPER.featured.eyebrow}</span>
            <h3 className="promo-card-title promo-card-title-xl">{MEET_THE_DEVELOPER.featured.title}</h3>
            <span className="card-pill card-pill-white">
              <PlaySmallIcon className="card-pill-icon" />
              {MEET_THE_DEVELOPER.featured.cta}
            </span>
          </div>
          <picture className="promo-card-media promo-card-mask-center">
            <source media="(max-width: 767.98px) and (orientation: portrait)" srcSet={featuredMobileImg} />
            <img src={featuredDesktopImg} alt="" className="promo-card-img" decoding="async" />
          </picture>
        </a>

        {/* Desktop featured card (>= 768px) */}
        <a
          href={MEET_THE_DEVELOPER.featured.href}
          className="promo-card promo-card-wide promo-card-align-left promo-card-aspect-wide promo-card-ride-along meet-featured-desktop"
          data-measure="meet-featured-desktop"
        >
          <div className="promo-card-content promo-card-content-left promo-card-gap-sm">
            <span className="promo-card-eyebrow promo-card-eyebrow-sm">{MEET_THE_DEVELOPER.featured.eyebrow}</span>
            <h3 className="promo-card-title promo-card-title-md">{MEET_THE_DEVELOPER.featured.title}</h3>
            <span className="card-pill card-pill-white">
              <PlaySmallIcon className="card-pill-icon" />
              {MEET_THE_DEVELOPER.featured.cta}
            </span>
          </div>
          <picture className="promo-card-media promo-card-mask-left">
            <img src={featuredDesktopImg} alt="" className="promo-card-img" decoding="async" />
          </picture>
        </a>

        {/* Three project cards */}
        <div className="meet-project-track" data-measure="meet-project-track">
          <div ref={trackRef} className="meet-project-row" onScroll={handleTrackScroll}>
            {MEET_THE_DEVELOPER.projects.map((project, idx) => (
              <div key={project.title} className="meet-project-slide">
                <a
                  href={project.href}
                  className="promo-card promo-card-portrait"
                  style={{ '--card-bg': PROJECT_BGS[idx] }}
                  data-measure={`meet-project-card-${idx + 1}`}
                >
                  <div className="promo-card-content promo-card-content-center promo-card-portrait-content">
                    <span
                      className="promo-card-eyebrow promo-card-eyebrow-project"
                      data-measure={`meet-project-eyebrow-${idx + 1}`}
                    >
                      {project.eyebrow}
                    </span>
                    <h3
                      className={`promo-card-title promo-card-title-project${project.smallHeadline ? ' promo-card-title-project-sm' : ''}`}
                      data-measure={`meet-project-title-${idx + 1}`}
                    >
                      {project.title}
                    </h3>
                  </div>
                  <picture className="promo-card-media promo-card-media-top promo-card-mask-portrait">
                    <img src={PROJECT_IMAGES[idx]} alt="" className="promo-card-img" decoding="async" />
                  </picture>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel dots for mobile & tablet (< 1280px) */}
        <div className="meet-project-dots" role="tablist" aria-label="Projects">
          {MEET_THE_DEVELOPER.projects.map((project, idx) => (
            <button
              key={project.title}
              type="button"
              role="tab"
              aria-selected={activeSlide === idx}
              aria-label={`Show ${project.title}`}
              className="meet-dot"
              data-active={activeSlide === idx ? 'true' : 'false'}
              onClick={() => scrollToSlide(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
