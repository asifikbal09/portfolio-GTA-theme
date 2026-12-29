import { HIGHLIGHTS } from '../content.js'
import PromoCard from './PromoCard.jsx'
import openToWorkImg from '../assets/site/highlights/open-to-work.avif'
import afterHoursImg from '../assets/site/highlights/after-hours.avif'
import theHeistImg from '../assets/site/highlights/the-heist.avif'
import offTheClockImg from '../assets/site/highlights/off-the-clock.avif'

const HIGHLIGHT_THEME = {
  'open-to-work': {
    image: openToWorkImg,
    cardBg: '#4b2f54',
    dataTheme: 'rose',
    eyebrowColor: '#fee8ea',
    pillTone: 'peach',
  },
  'after-hours': {
    image: afterHoursImg,
    cardBg: '#243152',
    dataTheme: 'blue',
    eyebrowColor: '#b8f0ea',
    pillTone: 'lime',
  },
  'the-heist': {
    image: theHeistImg,
    cardBg: '#162623',
    dataTheme: 'teal',
    eyebrowColor: '#c6f5de',
    pillTone: 'gold',
  },
  'off-the-clock': {
    image: offTheClockImg,
    cardBg: '#2c3868',
    dataTheme: 'royal',
    eyebrowColor: '#ffe2db',
    pillTone: 'coral',
  },
}

export default function Highlights() {
  return (
    <section className="highlights-root" aria-label="Highlights" data-measure="highlights-root">
      <div className="page-grid highlights-grid" data-measure="highlights-grid">
        {HIGHLIGHTS.map((item, idx) => {
          const theme = HIGHLIGHT_THEME[item.id]
          return (
            <PromoCard
              key={item.id}
              href={item.href}
              aspect="wide"
              align={item.align}
              gap="sm"
              cardBg={theme.cardBg}
              dataTheme={theme.dataTheme}
              eyebrow={item.eyebrow}
              eyebrowSize="sm"
              eyebrowColor={theme.eyebrowColor}
              title={item.title}
              titleSize="compact"
              text={item.text}
              textClass="highlight-card-text"
              cta={item.cta}
              pillTone={theme.pillTone}
              image={theme.image}
              measurePrefix={`highlight-${idx + 1}`}
            />
          )
        })}
      </div>
    </section>
  )
}
