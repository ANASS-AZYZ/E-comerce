import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { Star } from 'lucide-react'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, formatMoney, normalizeCurrency } from '../services/currency'
import StoreNotFound from './StoreNotFound'
import StoreNavbar from '../components/storefront/StoreNavbar'
import '../components/storefront/PublicStorePage.css'
import './ProductDetailsPage.css'

const DEFAULT_PRIMARY_COLOR = '#f97316'

function imageSrc(value) {
  if (!value) return ''
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  return `${API_BASE_URL}${value}`
}

function Stars({ rating, onChange }) {
  return (
    <div className="product-details-stars">
      {[1, 2, 3, 4, 5].map((value) => (
        <button key={value} type="button" onClick={() => onChange?.(value)} aria-label={`${value} stars`}>
          <Star size={20} fill={value <= rating ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  )
}

export default function ProductDetailsPage() {
  const { slug, productId } = useParams()
  const [store, setStore] = useState(null)
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [cart, setCart] = useState([])
  const [form, setForm] = useState({ name: '', email: '', rating: 5, comment: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const load = async () => {
    setLoading(true)
    setNotFound(false)
    try {
      const [storeResponse, productResponse, reviewsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/public/stores/${slug}`),
        axios.get(`${API_BASE_URL}/api/public/stores/${slug}/products/${productId}`),
        axios.get(`${API_BASE_URL}/api/public/stores/${slug}/products/${productId}/reviews`),
      ])
      setStore(storeResponse.data)
      setProduct(productResponse.data)
      setReviews(Array.isArray(reviewsResponse.data) ? reviewsResponse.data : [])
    } catch (error) {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [slug, productId])

  const currency = normalizeCurrency(store?.currency || DEFAULT_CURRENCY)
  const primaryColor = store?.primaryColor || DEFAULT_PRIMARY_COLOR
  const cartTotal = useMemo(() => cart.reduce((total, item) => total + Number(item.price || 0) * item.quantity, 0), [cart])
  const gallery = product?.images?.length ? product.images : product?.imageUrl ? [{ imageUrl: product.imageUrl }] : []

  const submitReview = async (event) => {
    event.preventDefault()
    setMessage('')
    try {
      await axios.post(`${API_BASE_URL}/api/public/stores/${slug}/products/${productId}/reviews`, form)
      setForm({ name: '', email: '', rating: 5, comment: '' })
      setMessage('Review submitted. It will appear after approval.')
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Unable to submit review.')
    }
  }

  if (loading) return <div className="public-store-page public-store-loading"><div className="public-store-loading__bar" /><div className="public-store-loading__hero" /></div>
  if (notFound || !store || !product) return <StoreNotFound />

  return (
    <main className="public-store-page" dir="rtl" style={{ '--store-primary': primaryColor }}>
      <StoreNavbar store={store} cartTotal={cartTotal} currency={currency} />
      <section className="product-details">
        <div className="product-details__gallery">
          {gallery[0] ? <img src={imageSrc(gallery[0].imageUrl)} alt={product.name} /> : null}
        </div>
        <div className="product-details__info">
          <p className="product-details__category">{product.category}</p>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <strong>{formatMoney(product.price, currency)}</strong>
          <button type="button" onClick={() => setCart((current) => [...current, { ...product, quantity: 1 }])}>Buy now</button>
        </div>
      </section>
      <section className="product-details-reviews">
        <h2>Reviews</h2>
        {reviews.length === 0 ? <p className="product-details-empty">No approved reviews yet.</p> : reviews.map((review) => (
          <article key={review.id} className="product-details-review">
            <div><strong>{review.customerName}</strong><Stars rating={review.rating} /></div>
            <p>{review.comment}</p>
          </article>
        ))}
        <form onSubmit={submitReview} className="product-details-review-form">
          <h3>Write a review</h3>
          <input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="Name" required />
          <input type="email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} placeholder="Email" required />
          <Stars rating={form.rating} onChange={(rating) => setForm((prev) => ({ ...prev, rating }))} />
          <textarea value={form.comment} onChange={(event) => setForm((prev) => ({ ...prev, comment: event.target.value }))} placeholder="Comment" required />
          <button type="submit">Submit review</button>
          {message ? <p>{message}</p> : null}
        </form>
      </section>
    </main>
  )
}
