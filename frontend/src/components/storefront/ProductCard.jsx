import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../../config/env'
import { formatMoney } from '../../services/currency'
import './ProductCard.css'

function imageSrc(value) {
  if (!value) return ''
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  return `${API_BASE_URL}${value}`
}

export default function ProductCard({ product, currency, onBuyNow, storeSlug }) {
  const oldPrice = Number(product.compareAtPrice || 0)
  const newPrice = Number(product.price || 0)
  const discount = product.discountPercent || (oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0)

  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        {discount > 0 ? <span className="product-card__discount">-{discount}%</span> : null}
        <Link to={storeSlug ? `/store/${storeSlug}/product/${product.id}` : '#'}>
          {product.imageUrl ? <img src={imageSrc(product.imageUrl)} alt={product.name} /> : <div className="product-card__placeholder" />}
        </Link>
      </div>
      <div className="product-card__body">
        <h3>{product.name}</h3>
        <div className="product-card__rating" aria-label={`${product.rating || 5} stars`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} size={18} fill="currentColor" />
          ))}
        </div>
        <div className="product-card__prices">
          {oldPrice > newPrice ? <span className="product-card__old-price">{formatMoney(oldPrice, currency)}</span> : null}
          <span className="product-card__new-price">{formatMoney(newPrice, currency)}</span>
        </div>
        <button type="button" onClick={() => onBuyNow(product)}>شراء الآن</button>
      </div>
    </article>
  )
}
