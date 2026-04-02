import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Download, Pencil, Plus, Printer, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const STOREY_BLUE = '#1D4ED8'

function formatDate(value) {
  if (!value) {
    return '-'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`
}

function statusBadgeClass(status) {
  const normalized = (status || '').toLowerCase()

  if (normalized === 'closed' || normalized === 'paid' || normalized === 'fulfilled') {
    return 'border-green-200 bg-green-50 text-green-700'
  }

  if (normalized === 'open' || normalized === 'unpaid' || normalized === 'unfulfilled') {
    return 'border-gray-200 bg-gray-50 text-gray-700'
  }

  return 'border-slate-200 bg-slate-50 text-slate-700'
}

export default function Orders({ storeId, mode = 'all', onOrdersCountChange, currency = 'SAR' }) {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    searchOrders: '',
    searchProducts: '',
    confirmationStatus: '',
    status: '',
  })
  const [appliedFilters, setAppliedFilters] = useState({
    searchOrders: '',
    searchProducts: '',
    confirmationStatus: '',
    status: '',
  })

  const isAbandoned = mode === 'abandoned'
  const title = isAbandoned ? 'Abandoned Carts' : 'Orders'

  const authHeaders = useMemo(() => {
    const token = localStorage.getItem('storey_token')
    if (!token) {
      return null
    }

    return { Authorization: `Bearer ${token}` }
  }, [])

  const fetchOrders = useCallback(async () => {
    if (!authHeaders || !storeId) {
      setOrders([])
      return
    }

    setLoading(true)
    setError('')

    try {
      const endpoint = isAbandoned ? `${API_BASE_URL}/api/orders/abandoned` : `${API_BASE_URL}/api/orders`
      const params = isAbandoned
        ? { storeId }
        : {
            storeId,
            searchOrders: appliedFilters.searchOrders || undefined,
            searchProducts: appliedFilters.searchProducts || undefined,
            confirmationStatus: appliedFilters.confirmationStatus || undefined,
            status: appliedFilters.status || undefined,
          }

      const response = await axios.get(endpoint, {
        headers: authHeaders,
        params,
      })

      const nextOrders = Array.isArray(response.data) ? response.data : []
      setOrders(nextOrders)

      if (onOrdersCountChange && !isAbandoned) {
        const pendingCount = nextOrders.filter((order) => {
          const confirmation = (order.confirmationStatus || '').toLowerCase()
          const payment = (order.paymentStatus || '').toLowerCase()
          const shipping = (order.shippingStatus || '').toLowerCase()
          return confirmation === 'open' || payment === 'unpaid' || shipping === 'unfulfilled'
        }).length
        onOrdersCountChange(pendingCount)
      }
    } catch (requestError) {
      const apiMessage = requestError?.response?.data?.message || 'Unable to load orders.'
      setError(apiMessage)
      setOrders([])
      if (onOrdersCountChange && !isAbandoned) {
        onOrdersCountChange(0)
      }
    } finally {
      setLoading(false)
    }
  }, [appliedFilters.confirmationStatus, appliedFilters.searchOrders, appliedFilters.searchProducts, appliedFilters.status, authHeaders, isAbandoned, onOrdersCountChange, storeId])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const exportOrders = () => {
    if (orders.length === 0) {
      return
    }

    const header = ['Ref', 'Creation date', 'Customer', 'Confirmation', 'Payment', 'Shipping', 'Total']
    const rows = orders.map((order) => [
      order.reference,
      formatDate(order.creationDate),
      order.customer,
      order.confirmationStatus,
      order.paymentStatus,
      order.shippingStatus,
      Number(order.total || 0).toFixed(2),
    ])

    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'orders-export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{title}</h1>
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search for orders"
              value={filters.searchOrders}
              onChange={(event) => setFilters((prev) => ({ ...prev, searchOrders: event.target.value }))}
              className="w-full text-sm text-slate-700 outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search for products"
              value={filters.searchProducts}
              onChange={(event) => setFilters((prev) => ({ ...prev, searchProducts: event.target.value }))}
              className="w-full text-sm text-slate-700 outline-none"
            />
          </div>

          <select
            value={filters.confirmationStatus}
            onChange={(event) => setFilters((prev) => ({ ...prev, confirmationStatus: event.target.value }))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="">Confirmation status</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="">Filter by status</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Paid">Paid</option>
            <option value="Unfulfilled">Unfulfilled</option>
            <option value="Fulfilled">Fulfilled</option>
          </select>

          <button
            type="button"
            onClick={() => setAppliedFilters(filters)}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: STOREY_BLUE }}
          >
            Filter
          </button>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full border-collapse overflow-hidden rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Ref</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Confirmation status</th>
                <th className="px-4 py-3 font-semibold">Payment status</th>
                <th className="px-4 py-3 font-semibold">Shipping status</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={8}>Loading orders...</td>
                </tr>
              ) : null}

              {!loading && orders.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={8}>No orders found.</td>
                </tr>
              ) : null}

              {!loading && orders.map((order) => (
                <tr key={order.id} className="border-t border-slate-100 text-slate-700">
                  <td className="px-4 py-3 font-semibold text-[#1D4ED8]">{order.reference}</td>
                  <td className="px-4 py-3">{formatDate(order.creationDate)}</td>
                  <td className="px-4 py-3">{order.customer || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(order.confirmationStatus)}`}>
                      {order.confirmationStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(order.paymentStatus)}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(order.shippingStatus)}`}>
                      {order.shippingStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{Number(order.total || 0).toFixed(2)} {currency}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50" aria-label="Edit order">
                        <Pencil size={16} />
                      </button>
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50" aria-label="Print order">
                        <Printer size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Mass operations
        </button>

        <button
          type="button"
          onClick={exportOrders}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download size={16} />
          Export
        </button>

        <button
          type="button"
          onClick={() => navigate(`/dashboard/stores/${storeId}/orders/new`)}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: STOREY_BLUE }}
        >
          <Plus size={16} />
          Add an order
        </button>
      </div>
    </section>
  )
}
