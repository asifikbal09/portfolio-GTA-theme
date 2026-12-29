import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { MEET_THE_DEVELOPER } from '../content.js'
import { PlayHollowIcon } from './Icons.jsx'
import PromoCard from './PromoCard.jsx'
import CardCarousel from './CardCarousel.jsx'
import sceneImg from '../assets/site/meet-the-developer/scene.avif'
import featuredDesktopImg from '../assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobileImg from '../assets/site/meet-the-developer/featured-mobile.avif'
import card1Img from '../assets/site/meet-the-developer/card-1.avif'
import card2Img from '../assets/site/meet-the-developer/card-2.avif'
import card3Img from '../assets/site/meet-the-developer/card-3.avif'

const PROJECT_IMAGES = [card1Img, card2Img, card3Img]
const PROJECT_BGS = ['#252644', '#21254c', '#31223e']

export default function MeetTheDeveloper({ phase, cursorGlowRef }) {
  const rootRef = useRef(null)
  const sceneRef = useRef(null)
  const bgWrapRef = useRef(null)
  const bgPicRef = useRef(null)
  const contentRef = useRef(null)
  const textRef = useRef(null)
  const playBtnRef = useRef(null)
  const cardsWrapRef = useRef(null)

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
    enterTl.fromTo(playBtn, { autoAlpha: 0, pointerEvents: 'none' }, { autoAlpha: 1, pointerEvents: 'all', duration: 40, ease: 'sine.in' }, 70)
    enterTl.fromTo(text, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', duration: 70 }, 30)
    if (cursorGlow) {
      enterTl.fromTo(cursorGlow, { opacity: 1 }, { opacity: 0, duration: 61, immediateRender: false }, 0)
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
    exitTl.to(playBtn, { autoAlpha: 0, pointerEvents: 'none', duration: 60, ease: 'sine.out' }, 10)
    exitTl.to(bgWrap, { autoAlpha: 0, duration: 80, immediateRender: false }, 0)
    exitTl.to(text, { autoAlpha: 0, immediateRender: false }, 0)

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

  return (
    <section ref={rootRef} className="meet-root" aria-label={MEET_THE_DEVELOPER.scene.title} data-theme="indigo" data-measure="meet-root">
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
        <PromoCard
          href={MEET_THE_DEVELOPER.featured.href}
          aspect="tall"
          align="center"
          gap="lg"
          cardBg="#38365d"
          eyebrow={MEET_THE_DEVELOPER.featured.eyebrow}
          eyebrowSize="lg"
          title={MEET_THE_DEVELOPER.featured.title}
          titleSize="xl"
          cta={MEET_THE_DEVELOPER.featured.cta}
          pillTone="white"
          pillIcon="play"
          image={featuredDesktopImg}
          mobileImage={featuredMobileImg}
          className="meet-featured-mobile"
          measurePrefix="meet-featured-mobile"
        />

        <PromoCard
          href={MEET_THE_DEVELOPER.featured.href}
          aspect="wide"
          align="left"
          gap="sm"
          cardBg="#38365d"
          eyebrow={MEET_THE_DEVELOPER.featured.eyebrow}
          eyebrowSize="sm"
          title={MEET_THE_DEVELOPER.featured.title}
          titleSize="md"
          cta={MEET_THE_DEVELOPER.featured.cta}
          pillTone="white"
          pillIcon="play"
          image={featuredDesktopImg}
          className="meet-featured-desktop"
          measurePrefix="meet-featured-desktop"
        />

        <CardCarousel
          items={MEET_THE_DEVELOPER.projects}
          layout="three-col-xl"
          ariaLabel="Projects"
          trackMeasure="meet-project-track"
          renderItem={(project, idx) => (
            <PromoCard
              href={project.href}
              variant="portrait"
              align="center"
              cardBg={PROJECT_BGS[idx]}
              eyebrow={project.eyebrow}
              eyebrowSize="project"
              title={project.title}
              titleSize={project.smallHeadline ? 'project-sm' : 'project'}
              image={PROJECT_IMAGES[idx]}
              mediaPosition="top"
              measurePrefix={`meet-project-card-${idx + 1}`}
              eyebrowMeasure={`meet-project-eyebrow-${idx + 1}`}
              titleMeasure={`meet-project-title-${idx + 1}`}
            />
          )}
        />
      </div>
    </section>
  )
}
