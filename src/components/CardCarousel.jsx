import { useRef, useState } from 'react'

// Shared responsive grid + horizontal snap carousel with pagination dots.
// layout:
// - 'two-col': 2 columns on >=768px & landscape, 1-col snap carousel with dots on <768px portrait (Clients)
// - 'three-col': 3 columns on >=768px, 2-col carousel on <768px landscape, 1-col snap carousel with dots on <768px portrait (Blog)
// - 'three-col-xl': 3 columns on >=1280px, 2-col carousel on 768..1279px & landscape, 1-col snap carousel with dots on <768px portrait (Projects)
export default function CardCarousel({
  items,
  renderItem,
  layout = 'three-col',
  ariaLabel,
  trackMeasure,
}) {
  const rowRef = useRef(null)
  const [activeSlide, setActiveSlide] = useState(0)

  const handleScroll = () => {
    const el = rowRef.current
    if (!el || !el.firstElementChild) return
    const slideW = el.firstElementChild.getBoundingClientRect().width
    if (slideW > 0) {
      const idx = Math.round(el.scrollLeft / slideW)
      setActiveSlide(Math.max(0, Math.min(items.length - 1, idx)))
    }
  }

  const scrollToSlide = (idx) => {
    const el = rowRef.current
    if (!el || !el.children[idx]) return
    el.scrollTo({ left: el.children[idx].offsetLeft, behavior: 'smooth' })
  }

  return (
    <>
      <div className={`card-carousel card-carousel-${layout}`} data-measure={trackMeasure || undefined}>
        <div ref={rowRef} className="card-carousel-row" onScroll={handleScroll}>
          {items.map((item, idx) => (
            <div key={item.id || item.title || idx} className="card-carousel-slide">
              {renderItem(item, idx)}
            </div>
          ))}
        </div>
      </div>

      <div className={`card-carousel-dots card-carousel-dots-${layout}`} role="tablist" aria-label={ariaLabel}>
        <div className="card-carousel-dots-pill">
          {items.map((item, idx) => (
            <button
              key={item.id || item.title || idx}
              type="button"
              role="tab"
              aria-selected={activeSlide === idx}
              aria-label={`Show ${item.title || `item ${idx + 1}`}`}
              className="card-carousel-dot"
              data-active={activeSlide === idx ? 'true' : 'false'}
              onClick={() => scrollToSlide(idx)}
            />
          ))}
        </div>
      </div>
    </>
  )
}
