import { useState } from 'react'
import './FAQSection.css'

export default function FAQSection({ faqs }) {
  const [openId, setOpenId] = useState(faqs[0]?.id || null)

  return (
    <section className="storefront-section faq-section">
      <h2 className="faq-section__title">الأسئلة الشائعة</h2>
      <div className="faq-section__list">
        {faqs.map((faq) => {
          const open = openId === faq.id
          return (
            <article key={faq.id} className={`faq-section__item ${open ? 'faq-section__item--open' : ''}`}>
              <button type="button" onClick={() => setOpenId(open ? null : faq.id)}>
                <span>{faq.question}</span>
                <strong>{open ? '-' : '+'}</strong>
              </button>
              {open ? <p>{faq.answer}</p> : null}
            </article>
          )
        })}
      </div>
    </section>
  )
}
