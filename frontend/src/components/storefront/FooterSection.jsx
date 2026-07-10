import './FooterSection.css'

const socialIcons = {
  facebook: 'f',
  instagram: '◎',
  tiktok: '♪',
  x: 'X',
}

function FooterLogo({ store }) {
  if (store.logo) {
    return <img src={store.logo} alt={store.name || store.slug} />
  }

  return (
    <div className="footer-section__logo-mark">
      {(store.name || store.slug || 'S').charAt(0).toUpperCase()}
    </div>
  )
}

export default function FooterSection({ store, footer = [], socialLinks = [] }) {
  return (
    <footer id="footer" className="footer-section">
      <div className="footer-section__logo">
        <FooterLogo store={store} />
      </div>

      <div className="footer-section__columns">
        {footer.map((column) => (
          <div key={column.title} className="footer-section__column">
            <h3>{column.title}</h3>
            <span className="footer-section__line" />
            {column.links?.map((link) => (
              <a key={`${column.title}-${link.label}`} href={link.url || '#'}>{link.label}</a>
            ))}
          </div>
        ))}
      </div>

      <div className="footer-section__social">
        {socialLinks.map((link) => {
          const icon = socialIcons[link.platform] || socialIcons.facebook
          return (
            <a key={link.platform} href={link.url || '#'} aria-label={link.platform}>
              <span className="footer-section__social-symbol">{icon}</span>
            </a>
          )
        })}
      </div>
    </footer>
  )
}
