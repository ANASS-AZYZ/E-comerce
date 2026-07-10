import { Search, ShoppingCart } from 'lucide-react'
import { formatMoney } from '../../services/currency'
import './StoreNavbar.css'

function StoreLogo({ store }) {
  if (store.logo) {
    return <img className="store-navbar__logo-img" src={store.logo} alt={store.name || store.slug} />
  }

  return (
    <div className="store-navbar__logo-mark">
      <span>{(store.name || store.slug || 'S').charAt(0).toUpperCase()}</span>
    </div>
  )
}

export default function StoreNavbar({ store, cartTotal, currency }) {
  return (
    <header className="store-navbar">
      <div className="store-navbar__inner">
        <a className="store-navbar__logo" href={`/store/${store.slug}`} aria-label={store.name || store.slug}>
          <StoreLogo store={store} />
          <span className="store-navbar__logo-text">{store.name || store.slug}</span>
        </a>

        <nav className="store-navbar__links" aria-label="روابط المتجر">
          <a href={`/store/${store.slug}`}>الرئيسية</a>
          <a href="#categories">التصنيفات</a>
          <a href="#footer">اتصل بنا</a>
        </nav>

        <div className="store-navbar__actions">
          <button className="store-navbar__icon-button" type="button" aria-label="بحث">
            <Search size={25} />
          </button>
          <a className="store-navbar__cart" href="#products" aria-label="السلة">
            <ShoppingCart size={28} />
            <span>{formatMoney(cartTotal, currency)}</span>
          </a>
        </div>
      </div>
    </header>
  )
}
