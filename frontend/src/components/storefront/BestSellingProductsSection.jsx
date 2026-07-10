import ProductCard from './ProductCard'
import './BestSellingProductsSection.css'

export default function BestSellingProductsSection({ products, currency, onBuyNow, storeSlug }) {
  return (
    <section id="products" className="storefront-section best-selling-section">
      <h2 className="storefront-section-title">الأكثر مبيعاً</h2>
      <div className="best-selling-section__grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} currency={currency} onBuyNow={onBuyNow} storeSlug={storeSlug} />
        ))}
      </div>
    </section>
  )
}
