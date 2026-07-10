import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, normalizeCurrency } from '../services/currency'
import StoreNotFound from './StoreNotFound'
import StoreNavbar from '../components/storefront/StoreNavbar'
import ProductCard from '../components/storefront/ProductCard'
import '../components/storefront/PublicStorePage.css'
import './CategoryProductsPage.css'

const DEFAULT_PRIMARY_COLOR = '#f97316'

function imageSrc(value) {
  if (!value) return ''
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  return `${API_BASE_URL}${value}`
}

function formatCategoryName(value) {
  if (!value) return 'Category'
  return value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export default function CategoryProductsPage() {
  const { slug, categorySlug } = useParams()
  const [store, setStore] = useState(null)
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!slug || !categorySlug) {
      setNotFound(true)
      setLoading(false)
      return
    }

    const loadCategoryProducts = async () => {
      setLoading(true)
      setNotFound(false)
      try {
        const [storeResponse, categoriesResponse, productsResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}`),
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}/categories`),
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}/categories/${categorySlug}/products`),
        ])

        const categories = Array.isArray(categoriesResponse.data) ? categoriesResponse.data : []
        setStore(storeResponse.data)
        setCategory(categories.find((item) => item.slug === categorySlug) || null)
        setProducts(Array.isArray(productsResponse.data) ? productsResponse.data : [])
      } catch (error) {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    loadCategoryProducts()
  }, [slug, categorySlug])

  const currency = normalizeCurrency(store?.currency || DEFAULT_CURRENCY)
  const primaryColor = store?.primaryColor || DEFAULT_PRIMARY_COLOR
  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + Number(item.price || 0) * item.quantity, 0),
    [cart],
  )

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      }
      return [...current, { ...product, quantity: 1 }]
    })
  }

  if (loading) {
    return (
      <div className="public-store-page public-store-loading" dir="rtl">
        <div className="public-store-loading__bar" />
        <div className="public-store-loading__hero" />
      </div>
    )
  }

  if (notFound || !store) {
    return <StoreNotFound />
  }

  const categoryName = category?.name || formatCategoryName(categorySlug)

  return (
    <main className="public-store-page" dir="rtl" style={{ '--store-primary': primaryColor }}>
      <StoreNavbar store={store} cartTotal={cartTotal} currency={currency} />

      <section className="category-products-hero">
        {category?.imageUrl ? <img src={imageSrc(category.imageUrl)} alt={categoryName} /> : null}
        <div className="category-products-hero__overlay">
          <p>{store.name || store.slug}</p>
          <h1>{categoryName}</h1>
        </div>
      </section>

      <section id="products" className="storefront-section category-products-section">
        <h2 className="storefront-section-title">{categoryName}</h2>
        {products.length === 0 ? (
          <div className="category-products-empty">No products in this category yet</div>
        ) : (
          <div className="category-products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} currency={currency} onBuyNow={addToCart} storeSlug={store.slug || slug} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
