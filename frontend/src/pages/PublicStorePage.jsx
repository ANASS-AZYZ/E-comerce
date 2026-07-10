import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, normalizeCurrency } from '../services/currency'
import StoreNotFound from './StoreNotFound'
import StoreNavbar from '../components/storefront/StoreNavbar'
import HeroBannerSection from '../components/storefront/HeroBannerSection'
import CategoriesSection from '../components/storefront/CategoriesSection'
import BestSellingProductsSection from '../components/storefront/BestSellingProductsSection'
import WhyChooseUsSection from '../components/storefront/WhyChooseUsSection'
import FAQSection from '../components/storefront/FAQSection'
import FooterSection from '../components/storefront/FooterSection'
import '../components/storefront/PublicStorePage.css'

const DEFAULT_PRIMARY_COLOR = '#f97316'

export default function PublicStorePage() {
  const { slug } = useParams()
  const [store, setStore] = useState(null)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [faqs, setFaqs] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!slug) {
      setNotFound(true)
      setLoading(false)
      return
    }

    const loadStorefront = async () => {
      setLoading(true)
      setNotFound(false)
      try {
        const [storeResponse, categoriesResponse, productsResponse, faqsResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}`),
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}/categories`),
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}/products/best-selling`),
          axios.get(`${API_BASE_URL}/api/public/stores/${slug}/faqs`),
        ])

        setStore(storeResponse.data)
        setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [])
        setProducts(Array.isArray(productsResponse.data) ? productsResponse.data : [])
        setFaqs(Array.isArray(faqsResponse.data) ? faqsResponse.data : [])
      } catch (error) {
        if (error?.response?.status === 404) {
          setNotFound(true)
        } else {
          setNotFound(true)
        }
      } finally {
        setLoading(false)
      }
    }

    loadStorefront()
  }, [slug])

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

  return (
    <main className="public-store-page" dir="rtl" style={{ '--store-primary': primaryColor }}>
      <StoreNavbar store={store} cartTotal={cartTotal} currency={currency} />
      <HeroBannerSection store={store} hero={store.hero} />
      <CategoriesSection categories={categories} storeSlug={store.slug || slug} />
      <BestSellingProductsSection products={products} currency={currency} onBuyNow={addToCart} storeSlug={store.slug || slug} />
      <WhyChooseUsSection />
      <FAQSection faqs={faqs} />
      <FooterSection store={store} footer={store.footer} socialLinks={store.socialLinks} />
    </main>
  )
}
