import { CLIENTS } from '../content.js'
import { ArrowRightIcon } from './Icons.jsx'
import PromoCard from './PromoCard.jsx'
import CardCarousel from './CardCarousel.jsx'
import clientsImg from '../assets/site/clients/clients.avif'
import testimonialImg from '../assets/site/clients/testimonial.avif'

const CLIENT_MEDIA = {
  clients: { image: clientsImg, cardBg: '#000000' },
  testimonial: { image: testimonialImg, cardBg: '#252644' },
}

export default function Clients() {
  return (
    <section className="page-grid clients-root" aria-label={CLIENTS.heading} data-theme="plum" data-measure="clients-root">
      <div className="clients-header" data-measure="clients-header">
        <h2 className="clients-heading" data-measure="clients-heading">
          {CLIENTS.heading}
        </h2>
        <a
          href={CLIENTS.viewAll.href}
          className="section-view-all clients-view-all-desktop"
          data-measure="clients-view-all"
        >
          {CLIENTS.viewAll.label}
          <ArrowRightIcon className="section-view-all-icon" />
        </a>
        <a
          href={CLIENTS.viewAll.href}
          className="clients-view-all-mobile"
          aria-label={CLIENTS.viewAll.label}
          data-measure="clients-view-all-mobile"
        >
          <ArrowRightIcon className="clients-view-all-mobile-icon" />
        </a>
      </div>

      <CardCarousel
        items={CLIENTS.cards}
        layout="two-col"
        ariaLabel={CLIENTS.heading}
        trackMeasure="clients-track"
        renderItem={(card, idx) => {
          const media = CLIENT_MEDIA[card.id]
          return (
            <PromoCard
              href={card.href}
              variant="portrait"
              align="left"
              cardBg={media.cardBg}
              eyebrow={card.eyebrow}
              eyebrowSize="sm"
              title={card.title}
              titleSize="compact"
              cta={card.cta}
              pillTone="pink"
              image={media.image}
              mediaPosition="top"
              measurePrefix={`clients-card-${idx + 1}`}
            />
          )
        }}
      />
    </section>
  )
}
