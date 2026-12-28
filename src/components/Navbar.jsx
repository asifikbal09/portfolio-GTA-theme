import { NAVBAR } from '../content.js'

// Bold geometric GTD monogram sized to match the live navbar's 46:35 mark proportions.
function MonogramIcon() {
  return (
    <svg
      data-measure="nav-logo-svg"
      viewBox="0 0 46 35"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* G */}
      <path
        d="M1 8.5C1 4.2 3.8 1.5 8.6 1.5H15.2V7.6H9.2C7.4 7.6 6.7 8.4 6.7 10.2V24.8C6.7 26.6 7.4 27.4 9.2 27.4H10.5V20.5H8.5V15.1H15.5V33.5H8.4C3.7 33.5 1 30.8 1 26.5V8.5Z"
        fill="currentColor"
      />
      {/* T */}
      <path d="M16.5 1.5H30.3V7.6H26.1V33.5H20.7V7.6H16.5V1.5Z" fill="currentColor" />
      {/* D */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M31.4 1.5H38.2C42.7 1.5 45 4.2 45 8.5V26.5C45 30.8 42.7 33.5 38.2 33.5H31.4V1.5ZM36.8 7.6V27.4H37.8C39.2 27.4 39.6 26.6 39.6 24.8V10.2C39.6 8.4 39.2 7.6 37.8 7.6H36.8Z"
        fill="currentColor"
      />
    </svg>
  )
}

export default function Navbar({ showCta = false, navRef, ctaWrapRef }) {
  return (
    <nav ref={navRef} className="site-nav" aria-label="Primary navigation" data-measure="nav">
      <a href="#main-content" className="nav-skip">
        {NAVBAR.skipLabel}
      </a>

      <a
        href={NAVBAR.monogramHref}
        className="nav-logo-link"
        aria-label={NAVBAR.monogramLabel}
        data-measure="nav-logo-link"
      >
        <MonogramIcon />
      </a>

      <div className="nav-right" data-measure="nav-right">
        <div
          ref={ctaWrapRef}
          className="nav-cta-wrap"
          data-visible={showCta ? 'true' : 'false'}
          aria-hidden={!showCta}
          data-measure="nav-cta-wrap"
        >
          <a
            href={NAVBAR.cta.href}
            className="nav-cta-btn"
            tabIndex={showCta ? 0 : -1}
            data-measure="nav-cta-btn"
          >
            {NAVBAR.cta.label}
          </a>
        </div>

        <button
          type="button"
          className="nav-menu-btn"
          aria-label={NAVBAR.menuLabel}
          aria-expanded="false"
          data-measure="nav-menu-btn"
        >
          <span className="nav-menu-bar" data-measure="nav-menu-bar-1" aria-hidden="true" />
          <span className="nav-menu-bar" data-measure="nav-menu-bar-2" aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
