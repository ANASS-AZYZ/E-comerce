import { BadgeCheck, Headphones, RefreshCcw, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import './WhyChooseUsSection.css'

const features = [
  { title: 'تسوق بثقة وراحة بال', text: 'حماية شاملة لجميع مشترياتك.', icon: ShoppingCart },
  { title: 'منتجات أصلية بجودة عالية', text: 'نوفر لك أفضل المنتجات.', icon: BadgeCheck },
  { title: 'توصيل سريع ومضمون', text: 'نتعاون مع شركات شحن موثوقة.', icon: Truck },
  { title: 'ضمان استرجاع الأموال', text: 'يمكنك استرجاع أموالك بكل سهولة.', icon: RefreshCcw },
  { title: 'دعم عملاء على مدار الساعة', text: 'فريقنا مستعد دائماً لمساعدتك.', icon: Headphones },
  { title: 'دفع آمن 100%', text: 'خيارات دفع مرنة تشمل الدفع عند الاستلام.', icon: ShieldCheck },
]

export default function WhyChooseUsSection() {
  return (
    <section className="storefront-section why-section">
      <h2 className="why-section__title">لماذا نحن خيارك الأفضل</h2>
      <div className="why-section__grid">
        {features.map(({ title, text, icon: Icon }) => (
          <article key={title} className="why-section__item">
            <div className="why-section__icon">
              <Icon size={34} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
