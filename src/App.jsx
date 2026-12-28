import { useCallback, useEffect, useRef, useState } from 'react'
import { PAGE } from './content.js'
import { getHeroVariant, preloadHeroAssets } from './heroIntro.js'
import Loader from './components/Loader.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'

export default function App() {
  const navRef = useRef(null)
  const [phase, setPhase] = useState('loading') // 'loading' -> 'intro' -> 'done'
  const [loaderActive, setLoaderActive] = useState(true)
  const [loaderFading, setLoaderFading] = useState(false)
  const [introAssets, setIntroAssets] = useState(null)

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
      <div className="page-backdrop" aria-hidden="true" data-measure="bg-fixed" />
      <Loader active={loaderActive} fading={loaderFading} onDone={handleLoaderDone} />
      <Navbar navRef={navRef} showCta={false} />
      <main id="main-content">
        <Hero
          phase={phase}
          introAssets={introAssets}
          navRef={navRef}
          onIntroComplete={handleIntroComplete}
        />
      </main>
    </>
  )
}
