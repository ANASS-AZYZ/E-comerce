import { BadgeCheck, CreditCard, Headphones, Truck } from 'lucide-react'
import './HeroBannerSection.css'

const badgeIcons = [Headphones, Truck, BadgeCheck, CreditCard]

export default function HeroBannerSection({ store, hero }) {
  const badges = hero?.badges || []

  return (
    <section className="hero-banner" style={{ background: hero?.backgroundColor || 'var(--store-primary)' }}>
      <div className="hero-banner__media hero-banner__media--right">
        <div className="hero-banner__person-card">👍</div>
      </div>

      <div className="hero-banner__content">
        <h1>{hero?.title || `تسوق مع ${store.name}`}</h1>
        <p>{hero?.subtitle || 'منتجات مختارة بعناية وتجربة شراء سهلة وآمنة'}</p>
      </div>

      <div className="hero-banner__media hero-banner__media--left">
        {hero?.imageUrl ? <img src={hero.imageUrl} alt={hero.title || store.name} /> : <div className="hero-banner__product-cloud">🛍️</div>}
      </div>

      <div className="hero-banner__badges">
        {badges.map((badge, index) => {
          const Icon = badgeIcons[index % badgeIcons.length]
          const featured = badge.includes('100')
          return (
            <div key={badge} className={`hero-banner__badge ${featured ? 'hero-banner__badge--featured' : ''}`}>
              <Icon size={featured ? 54 : 40} strokeWidth={2.4} />
              <span>{badge}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
