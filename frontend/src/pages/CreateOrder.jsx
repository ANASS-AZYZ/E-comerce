import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { CircleAlert, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useOrderDraft } from '../context/OrderDraftContext'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, formatMoney } from '../services/currency'

export default function CreateOrder({ storeId, orderId = null, currency = DEFAULT_CURRENCY, resetToken = 0 }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { draft: form, setDraftField, resetDraft, hasUnsavedChanges } = useOrderDraft()
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    if (location.pathname.endsWith('/orders/new')) {
      resetDraft()
      setApiError('')
    }
  }, [location.pathname, resetDraft])

  useEffect(() => {
    if (resetToken > 0 && location.pathname.endsWith('/orders/new')) {
      resetDraft()
      setApiError('')
    }
  }, [location.pathname, resetDraft, resetToken])

  const total = useMemo(() => {
    const productSubtotal = Number(form.quantity || 1) * Number(form.unitPrice || 0)
    const subtotal = productSubtotal > 0 ? productSubtotal : Number(form.subtotal || 0)
    const coupon = Number(form.coupon || 0)
    const discount = Number(form.discountAmount || 0)
    const shippingFee = Number(form.shippingFee || 0)
    const vat = Number(form.vat || 0)
    return Math.max(0, subtotal - coupon - discount + shippingFee + vat)
  }, [form.coupon, form.discountAmount, form.quantity, form.shippingFee, form.subtotal, form.unitPrice, form.vat])

  useEffect(() => {
    const token = localStorage.getItem('storey_token')
    if (!token || !orderId || orderId === 'new') {
      return
    }

    axios
      .get(`${API_BASE_URL}/api/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        const order = response.data || {}
        const firstItem = Array.isArray(order.items) ? order.items[0] : null
        onFieldChange('customerName', order.customer || '')
        onFieldChange('customerEmail', order.customerEmail || '')
        onFieldChange('customerPhone', order.customerPhone || '')
        onFieldChange('productSearch', firstItem?.productName || '')
        onFieldChange('quantity', String(firstItem?.quantity || 1))
        onFieldChange('unitPrice', String(firstItem?.unitPrice || order.total || 0))
        onFieldChange('paymentStatus', order.paymentStatus || 'Pending')
        onFieldChange('shippingStatus', order.shippingStatus || 'Preparing')
        onFieldChange('note', order.note || '')
        onFieldChange('tags', order.tags || '')
      })
      .catch(() => setApiError('Unable to load order.'))
  }, [orderId])

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return undefined
    }

    const onBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
      return ''
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [hasUnsavedChanges])

  const onFieldChange = (field, value) => {
    setDraftField(field, value)
  }

  const saveOrder = async () => {
    const token = localStorage.getItem('storey_token')
    if (!token || !storeId) {
      return
    }

    setSaving(true)
    setApiError('')

    try {
      const payload = {
        storeId: Number(storeId),
        customerName: form.customerName || 'Guest',
        customerEmail: form.customerEmail || null,
        customerPhone: form.customerPhone || null,
        customerAddress: form.customerAddress || null,
        customerCity: form.customerCity || null,
        customerNotes: form.customerNotes || null,
        subtotal: Number(form.quantity || 1) * Number(form.unitPrice || 0),
        shippingFee: Number(form.shippingFee || 0),
        discount: Number(form.discountAmount || 0),
        tax: Number(form.vat || 0),
        total,
        paymentMethod: form.paymentMethod,
        shippingMethod: form.shippingMethod,
        confirmationStatus: 'Pending',
        paymentStatus: form.paymentStatus || 'Pending',
        shippingStatus: form.shippingStatus || 'Preparing',
        note: form.note || null,
        tags: form.tags || null,
        abandoned: false,
        items: form.productSearch
          ? [
              {
                productName: form.productSearch,
                quantity: Number(form.quantity || 1),
                unitPrice: Number(form.unitPrice || 0),
                discount: Number(form.discountAmount || 0),
              },
            ]
          : [],
      }

      if (orderId && orderId !== 'new') {
        await axios.put(`${API_BASE_URL}/api/orders/${orderId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        })
      } else {
        await axios.post(
          `${API_BASE_URL}/api/orders`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        )
      }

      resetDraft()
      navigate(`/dashboard/stores/${storeId}/orders`)
    } catch (error) {
      const message = error?.response?.data?.message || 'Unable to save order right now.'
      setApiError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{orderId && orderId !== 'new' ? 'Edit order' : 'Create order'}</h1>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              value={form.productSearch}
              onChange={(event) => onFieldChange('productSearch', event.target.value)}
              className="w-full text-sm text-slate-700 outline-none"
              placeholder="Search for products"
            />
          </div>

          {form.productSearch ? (
            <div className="mt-3 rounded-xl border border-primary bg-primary-tint px-4 py-3 text-slate-800">
              <p className="font-medium">{form.productSearch}</p>
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Quantity</span>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(event) => onFieldChange('quantity', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Price</span>
              <input
                type="number"
                min="0"
                value={form.unitPrice}
                onChange={(event) => onFieldChange('unitPrice', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Discount</span>
              <input
                type="number"
                value={form.discountAmount}
                onChange={(event) => onFieldChange('discountAmount', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Discount type</span>
              <select
                value={form.discountType}
                onChange={(event) => onFieldChange('discountType', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              >
                <option>Fixed amount</option>
                <option>Percentage</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Discount reason</span>
              <input
                type="text"
                value={form.discountReason}
                onChange={(event) => onFieldChange('discountReason', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
                placeholder="Discount reason"
              />
            </label>
          </div>

          <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            <p className="inline-flex items-center gap-2">
              <CircleAlert size={16} />
              <span>Review payment and shipping before saving the order.</span>
            </p>
          </div>

          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Subtotal</th>
                  <th className="px-4 py-3 font-semibold">Coupon</th>
                  <th className="px-4 py-3 font-semibold">Discount</th>
                  <th className="px-4 py-3 font-semibold">Shipping fee</th>
                  <th className="px-4 py-3 font-semibold">VAT (0.00%)</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-slate-700">
                  <td className="px-4 py-3">{formatMoney(Number(form.quantity || 1) * Number(form.unitPrice || 0), currency)}</td>
                  <td className="px-4 py-3">- {formatMoney(form.coupon, currency)}</td>
                  <td className="px-4 py-3">-{formatMoney(form.discountAmount, currency)}</td>
                  <td className="px-4 py-3">{formatMoney(form.shippingFee, currency)}</td>
                  <td className="px-4 py-3">{formatMoney(form.vat, currency)}</td>
                  <td className="px-4 py-3 font-semibold text-primary">{formatMoney(total, currency)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <label className="mt-5 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Note</span>
            <textarea
              rows={5}
              value={form.note}
              onChange={(event) => onFieldChange('note', event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              placeholder="Add a note to this order"
            />
          </label>
        </article>

        <div className="space-y-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-4xl font-semibold tracking-tight text-slate-900">Find or create a customer</h2>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  value={form.customerName}
                  onChange={(event) => onFieldChange('customerName', event.target.value)}
                  className="w-full text-sm text-slate-700 outline-none"
                  placeholder="Search for customer"
                />
              </div>
              <input
                type="email"
                value={form.customerEmail}
                onChange={(event) => onFieldChange('customerEmail', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
                placeholder="Customer email"
              />
              <input
                type="tel"
                value={form.customerPhone}
                onChange={(event) => onFieldChange('customerPhone', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
                placeholder="Customer phone"
              />
              <input
                type="text"
                value={form.customerAddress}
                onChange={(event) => onFieldChange('customerAddress', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
                placeholder="Address"
              />
              <input
                type="text"
                value={form.customerCity}
                onChange={(event) => onFieldChange('customerCity', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
                placeholder="City"
              />
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-4xl font-semibold tracking-tight text-slate-900">Payment</h2>
            <div className="mt-4 space-y-2">
              <select value={form.paymentMethod} onChange={(event) => onFieldChange('paymentMethod', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                <option>Cash on Delivery</option>
                <option>Card</option>
                <option>Bank Transfer</option>
              </select>
              <select value={form.paymentStatus} onChange={(event) => onFieldChange('paymentStatus', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                <option>Pending</option>
                <option>Paid</option>
                <option>Cash on Delivery</option>
                <option>Refunded</option>
              </select>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-4xl font-semibold tracking-tight text-slate-900">Shipping</h2>
            <div className="mt-4 space-y-2">
              <input value={form.shippingMethod} onChange={(event) => onFieldChange('shippingMethod', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700" placeholder="Shipping method" />
              <select value={form.shippingStatus} onChange={(event) => onFieldChange('shippingStatus', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                <option>Preparing</option>
                <option>Shipped</option>
                <option>Delivered</option>
                <option>Returned</option>
              </select>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-4xl font-semibold tracking-tight text-slate-900">Tags</h2>
            <input
              type="text"
              value={form.tags}
              onChange={(event) => onFieldChange('tags', event.target.value)}
              className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
              placeholder="Type in (comma separated)"
            />
          </article>
        </div>
      </div>

      {apiError ? <p className="mt-3 text-sm text-red-600">{apiError}</p> : null}

      <div className="sticky bottom-0 mt-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={saveOrder}
            disabled={saving}
            className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? 'Saving...' : 'Save Order'}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/dashboard/stores/${storeId}/orders`)}
            className="ml-3 rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </section>
  )
}
