import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowRightIcon, PlaySmallIcon } from './Icons.jsx'

const PORTRAIT_MOBILE_QUERY = '(max-width: 767.98px) and (orientation: portrait)'

const TITLE_SIZE_CLASS = {
  compact: 'promo-card-title-compact',
  md: 'promo-card-title-md',
  xl: 'promo-card-title-xl',
  tall: 'services-tall-title',
  project: 'promo-card-title-project',
  'project-sm': 'promo-card-title-project promo-card-title-project-sm',
}

const EYEBROW_SIZE_CLASS = {
  sm: 'promo-card-eyebrow-sm',
  lg: 'promo-card-eyebrow-lg',
  project: 'promo-card-eyebrow-project',
}

export default function PromoCard({
  href,
  variant = 'wide', // 'wide' | 'portrait'
  aspect = 'wide', // 'wide' | 'tall' (for wide variant)
  align = 'left', // 'left' | 'center' | 'right'
  valign = 'bottom', // 'bottom' | 'center'
  gap = 'sm', // 'sm' | 'lg'
  cardBg,
  dataTheme,
  eyebrow,
  eyebrowSize = 'sm',
  eyebrowColor,
  title,
  titleSize = 'compact',
  text,
  textClass = '',
  cta,
  pillTone = 'peach', // 'white' | 'peach' | 'lime' | 'gold' | 'coral' | 'pink'
  pillIcon = 'arrow', // 'arrow' | 'play' | 'none'
  image,
  mobileImage,
  mediaPosition = 'center', // 'center' | 'top' | 'top-wide'
  className = '',
  measurePrefix,
  cardMeasure,
  eyebrowMeasure,
  titleMeasure,
}) {
  const cardRef = useRef(null)
  const isPortrait = variant === 'portrait'

  // Live PromoCard motion (chunk-15j48k1d4b8t4.js):
  // 1. Subtle 0.985 -> 1.0 scroll-entrance scale as the card glides into view.
  // 2. Pointer-tracking radial mask shift (--mask-x, --mask-y, 0.3s linear quickTo) on fine pointers.
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
    tl.fromTo(el, { scale: 0.985 }, { scale: 1, duration: 50 }, 0)
    tl.to(el, { scale: 1, duration: 50 }, 50)

    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (coarsePointer || isPortrait) {
      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    }

    const setX = gsap.quickSetter(el, '--mask-x', '%')
    const setY = gsap.quickSetter(el, '--mask-y', '%')
    const state = { x: -5, y: 140 }
    setX(-5)
    setY(140)
    const toX = gsap.quickTo(state, 'x', { duration: 0.3, ease: 'none', onUpdate: () => setX(state.x) })
    const toY = gsap.quickTo(state, 'y', { duration: 0.3, ease: 'none', onUpdate: () => setY(state.y) })

    const onPointerMove = (e) => {
      const r = el.getBoundingClientRect()
      const nx = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width)
      const ny = gsap.utils.clamp(0, 1, (e.clientY - r.top) / r.height)
      toX(gsap.utils.clamp(-15, 5, -5 - 10 * ((nx - 0.5) * 2)))
      toY(gsap.utils.clamp(133, 147, 140 - 7 * ((ny - 0.5) * 2)))
    }
    const onPointerLeave = () => {
      toX(-5)
      toY(140)
    }

    el.addEventListener('pointermove', onPointerMove, { passive: true })
    el.addEventListener('pointerleave', onPointerLeave, { passive: true })

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [isPortrait])

  const maskClass = isPortrait
    ? 'promo-card-mask-portrait'
    : align === 'left'
      ? 'promo-card-mask-left'
      : align === 'right'
        ? 'promo-card-mask-right'
        : 'promo-card-mask-center'

  const mediaPosClass =
    mediaPosition === 'top'
      ? 'promo-card-media-top'
      : mediaPosition === 'top-wide'
        ? 'promo-card-media-top-wide'
        : ''

  const cardClasses = [
    'promo-card',
    isPortrait ? 'promo-card-portrait' : 'promo-card-wide',
    isPortrait && align === 'left' ? 'promo-card-portrait-left' : '',
    !isPortrait ? `promo-card-align-${align}` : '',
    !isPortrait && valign === 'center' ? 'promo-card-valign-center' : '',
    !isPortrait ? `promo-card-aspect-${aspect}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const contentClasses = [
    'promo-card-content',
    isPortrait
      ? align === 'left'
        ? 'promo-card-content-left promo-card-portrait-content promo-card-portrait-content-left'
        : 'promo-card-content-center promo-card-portrait-content'
      : `promo-card-content-${align} promo-card-gap-${gap}`,
  ].join(' ')

  return (
    <a
      ref={cardRef}
      href={href}
      className={cardClasses}
      style={cardBg ? { '--card-bg': cardBg } : undefined}
      data-theme={dataTheme || undefined}
      data-measure={cardMeasure || measurePrefix || undefined}
    >
      <div
        className={contentClasses}
        data-measure={measurePrefix ? `${measurePrefix}-content` : undefined}
      >
        {eyebrow && (
          <span
            className={`promo-card-eyebrow ${EYEBROW_SIZE_CLASS[eyebrowSize] || ''}`}
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
            data-measure={eyebrowMeasure || (measurePrefix ? `${measurePrefix}-eyebrow` : undefined)}
          >
            {eyebrow}
          </span>
        )}
        <h3
          className={`promo-card-title ${TITLE_SIZE_CLASS[titleSize] || ''}`}
          data-measure={titleMeasure || (measurePrefix ? `${measurePrefix}-title` : undefined)}
        >
          {Array.isArray(title)
            ? title.map((line, i) => (
                <span key={line}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))
            : title}
        </h3>
        {text && (
          <p
            className={`promo-card-text ${textClass}`.trim()}
            data-measure={measurePrefix ? `${measurePrefix}-text` : undefined}
          >
            {text}
          </p>
        )}
        {cta && (
          <span
            className={`card-pill card-pill-${pillTone}`}
            data-measure={measurePrefix ? `${measurePrefix}-cta` : undefined}
          >
            {pillIcon === 'play' && <PlaySmallIcon className="card-pill-icon" />}
            {cta}
            {pillIcon === 'arrow' && <ArrowRightIcon className="card-pill-icon" />}
          </span>
        )}
      </div>

      <picture className={`promo-card-media ${mediaPosClass} ${maskClass}`.trim()}>
        {mobileImage && <source media={PORTRAIT_MOBILE_QUERY} srcSet={mobileImage} />}
        <img src={image} alt="" className="promo-card-img" decoding="async" />
      </picture>
    </a>
  )
}
