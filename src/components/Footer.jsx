import { FOOTER } from '../content.js'
import { BuildIcon, SocialIcon } from './Icons.jsx'
import footerLogoImg from '../assets/site/footer/logo.avif'

function RatingBadgeIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="46" height="70" rx="2" fill="#ffffff" stroke="#ffffff" strokeWidth="2" />
      <rect x="3" y="3" width="42" height="12" fill="#0c0d1b" />
      <text
        x="24"
        y="12"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="Barlow Condensed, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="0.06em"
      >
        RATED
      </text>
      <text
        x="24"
        y="50"
        textAnchor="middle"
        fill="#0c0d1b"
        fontFamily="Barlow Condensed, sans-serif"
        fontSize="38"
        fontWeight="900"
      >
        D
      </text>
      <rect x="3" y="57" width="42" height="12" fill="#0c0d1b" />
      <text
        x="24"
        y="65.5"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="Barlow Condensed, sans-serif"
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="0.05em"
      >
        DEV
      </text>
    </svg>
  )
}

export default function Footer() {
  return (
    <div className="footer-root" data-theme="indigo" data-measure="footer-root">
      <div className="footer-wrap" data-measure="footer-wrap">
        <div className="footer-logo-row">
          <img
            src={footerLogoImg}
            alt="Grand Theft Developer"
            className="footer-logo"
            decoding="async"
            data-measure="footer-logo"
          />
        </div>

        <footer className="footer-el" data-measure="footer-el">
          <div className="page-grid footer-pill-wrap" data-measure="footer-pill-wrap">
            <a href={FOOTER.pill.href} className="footer-pill" data-measure="footer-pill">
              <strong className="footer-pill-title" data-measure="footer-pill-title">
                <BuildIcon className="footer-pill-icon" />
                {FOOTER.pill.title}
              </strong>
              <span className="footer-pill-text" data-measure="footer-pill-text">
                {FOOTER.pill.text}
              </span>
            </a>
          </div>

          <nav className="footer-nav" aria-label="Social and utility links" data-measure="footer-nav">
            <div className="footer-socials" data-measure="footer-socials">
              {FOOTER.socials.map((item, idx) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="footer-social-btn"
                  aria-label={item.label}
                  data-measure={`footer-social-${idx + 1}`}
                >
                  <SocialIcon name={item.label} className="footer-social-icon" />
                </a>
              ))}
            </div>

            <div className="footer-links" data-measure="footer-links">
              {FOOTER.links.map((item, idx) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="footer-link"
                  data-measure={`footer-link-${idx + 1}`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div className="footer-badge" data-measure="footer-badge">
            <div className="footer-badge-row">
              <RatingBadgeIcon className="footer-badge-icon" data-measure="footer-badge-icon" />
              <div className="footer-badge-copy">
                <p className="footer-badge-text footer-badge-title" data-measure="footer-badge-text">
                  {FOOTER.badge.title}
                </p>
                <hr className="footer-badge-rule" />
                <p className="footer-badge-text">{FOOTER.badge.text}</p>
              </div>
            </div>
          </div>

          <div className="footer-legal" data-measure="footer-legal">
            <p className="footer-legal-text">{FOOTER.copyright}</p>
            <p className="footer-legal-text">{FOOTER.disclaimer}</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
