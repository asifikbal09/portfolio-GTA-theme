import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { PAGE } from './content.js'
import { getHeroVariant, preloadHeroAssets } from './heroIntro.js'
import Loader from './components/Loader.jsx'
import Navbar from './components/Navbar.jsx'
import CursorGlow from './components/CursorGlow.jsx'
import Hero from './components/Hero.jsx'
import MeetTheDeveloper from './components/MeetTheDeveloper.jsx'
import Services from './components/Services.jsx'
import CitySection from './components/CitySection.jsx'
import Highlights from './components/Highlights.jsx'
import Clients from './components/Clients.jsx'
import Blog from './components/Blog.jsx'
import Footer from './components/Footer.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const navRef = useRef(null)
  const navCtaWrapRef = useRef(null)
  const cursorGlowRef = useRef(null)
  const backdropRef = useRef(null)
  const [phase, setPhase] = useState('loading') // 'loading' -> 'intro' -> 'done'
  const [loaderActive, setLoaderActive] = useState(true)
  const [loaderFading, setLoaderFading] = useState(false)
  const [introAssets, setIntroAssets] = useState(null)
  const [showNavCta, setShowNavCta] = useState(false)

  useEffect(() => {
    document.title = PAGE.title
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', PAGE.description)
  }, [])

  // Lock scrolling while loader or intro is active
  useEffect(() => {
    const locked = phase !== 'done'
    document.documentElement.style.overflow = locked ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [phase])

  // Smooth scrolling via Lenis synced with GSAP ScrollTrigger (disabled during intro & reduced motion)
  useEffect(() => {
    if (phase !== 'done') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      smoothWheel: true,
    })

    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    const raf = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(raf)
      lenis.off('scroll', onScroll)
      lenis.destroy()
    }
  }, [phase])

  // Keep loader on screen until fonts + active hero images have decoded, then fade it out
  // while playing the intro behind it (or skip directly to final state under reduced motion).
  useEffect(() => {
    let cancelled = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const variant = getHeroVariant()

    const timeoutId = setTimeout(() => {
      if (cancelled) return
      setLoaderActive(false)
      setPhase('done')
    }, 10000)

    preloadHeroAssets(variant)
      .then((assets) => {
        if (cancelled) return
        clearTimeout(timeoutId)
        setIntroAssets(assets)
        if (reducedMotion) {
          setLoaderActive(false)
          setPhase('done')
        } else {
          setLoaderFading(true)
          setPhase('intro')
        }
      })
      .catch(() => {
        if (cancelled) return
        clearTimeout(timeoutId)
        setLoaderActive(false)
        setPhase('done')
      })

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [])

  const handleLoaderDone = useCallback(() => {
    setLoaderActive(false)
  }, [])

  const handleIntroComplete = useCallback(() => {
    setPhase('done')
  }, [])

  return (
    <>
      <CursorGlow glowRef={cursorGlowRef} backdropRef={backdropRef} visible={phase === 'done'} />
      <div ref={backdropRef} className="page-backdrop" aria-hidden="true" data-measure="bg-fixed" />
      <Loader active={loaderActive} fading={loaderFading} onDone={handleLoaderDone} />
      <Navbar navRef={navRef} ctaWrapRef={navCtaWrapRef} showCta={showNavCta} />
      <main id="main-content">
        <Hero
          phase={phase}
          introAssets={introAssets}
          navRef={navRef}
          ctaWrapRef={navCtaWrapRef}
          onCtaVisibleChange={setShowNavCta}
          onIntroComplete={handleIntroComplete}
        />
        <MeetTheDeveloper phase={phase} cursorGlowRef={cursorGlowRef} />
        <Services phase={phase} cursorGlowRef={cursorGlowRef} />
        <CitySection phase={phase} cursorGlowRef={cursorGlowRef} />
        <Highlights />
        <Clients />
        <Blog />
        <Footer />
      </main>
    </>
  )
}
