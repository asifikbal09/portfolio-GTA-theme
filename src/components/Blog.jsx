import { BLOG } from '../content.js'
import { ArrowRightIcon } from './Icons.jsx'
import CardCarousel from './CardCarousel.jsx'
import post1Img from '../assets/site/blog/post-1.avif'
import post2Img from '../assets/site/blog/post-2.avif'
import post3Img from '../assets/site/blog/post-3.avif'

const POST_IMAGES = {
  'post-1': post1Img,
  'post-2': post2Img,
  'post-3': post3Img,
}

export default function Blog() {
  return (
    <section className="page-grid blog-root" aria-label={BLOG.heading} data-theme="indigo" data-measure="blog-root">
      <div className="blog-header" data-measure="blog-header">
        <h2 className="blog-heading" data-measure="blog-heading">
          {BLOG.heading}
        </h2>
        <a href={BLOG.viewAll.href} className="section-view-all blog-view-all" data-measure="blog-view-all">
          <span className="blog-view-all-label">{BLOG.viewAll.label}</span>
          <ArrowRightIcon className="section-view-all-icon" />
        </a>
      </div>

      <CardCarousel
        items={BLOG.posts}
        layout="three-col"
        ariaLabel={BLOG.heading}
        trackMeasure="blog-track"
        renderItem={(post, idx) => (
          <a href={post.href} className="blog-card" data-measure={`blog-card-${idx + 1}`}>
            <div className="blog-card-img-wrap" data-measure={`blog-card-${idx + 1}-img-wrap`}>
              <img src={POST_IMAGES[post.id]} alt="" className="blog-card-img" decoding="async" />
            </div>
            <div className="blog-card-body" data-measure={`blog-card-${idx + 1}-body`}>
              <h3 className="blog-card-title" data-measure={`blog-card-${idx + 1}-title`}>
                {post.title}
              </h3>
              <p className="blog-card-date" data-measure={`blog-card-${idx + 1}-date`}>
                {post.date}
              </p>
            </div>
          </a>
        )}
      />
    </section>
  )
}
