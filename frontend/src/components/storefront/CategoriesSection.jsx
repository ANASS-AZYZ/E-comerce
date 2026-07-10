import CategoryCard from './CategoryCard'
import './CategoriesSection.css'

export default function CategoriesSection({ categories, storeSlug }) {
  return (
    <section id="categories" className="storefront-section categories-section">
      <h2 className="storefront-section-title">تصنيفاتنا</h2>
      <div className="categories-section__grid">
        {categories.map((category) => (
          <CategoryCard key={category.id || category.name} category={category} storeSlug={storeSlug} />
        ))}
      </div>
    </section>
  )
}
