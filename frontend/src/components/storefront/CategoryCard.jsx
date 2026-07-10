import { Link } from 'react-router-dom'
import './CategoryCard.css'
import { API_BASE_URL } from '../../config/env'

function imageSrc(value) {
  if (!value) return ''
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  return `${API_BASE_URL}${value}`
}

function categorySlug(category) {
  return category.slug || (category.name || 'category').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'category'
}

export default function CategoryCard({ category, storeSlug }) {
  const to = `/store/${storeSlug}/category/${categorySlug(category)}`
  return (
    <Link className="category-card" to={to}>
      <img src={imageSrc(category.imageUrl)} alt={category.name} />
      <div className="category-card__overlay">
        <h3>{category.name}</h3>
      </div>
    </Link>
  )
}
