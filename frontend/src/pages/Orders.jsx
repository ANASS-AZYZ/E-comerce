import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { BarChart3, CalendarDays, ChevronDown, ChevronsUpDown, Download, Pencil, Plus, Printer, Search, Upload, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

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
    return 'text-slate-700'
  }

  if (normalized === 'open' || normalized === 'unpaid' || normalized === 'unfulfilled') {
    return 'text-slate-700'
  }

  return 'text-slate-700'
}

function statusDotClass(status) {
  const normalized = (status || '').toLowerCase()
  if (normalized === 'closed' || normalized === 'paid' || normalized === 'fulfilled') {
    return 'bg-emerald-500'
  }
  return 'bg-slate-400'
}

function ExportOrdersModal({ open, onClose, onExport }) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <article className="w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-2xl font-semibold text-slate-900">Export orders</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X size={22} />
          </button>
        </header>

        <div className="grid gap-4 px-6 py-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Orders status</span>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-3 text-slate-700">
              <option>All</option>
              <option>Open</option>
              <option>Closed</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Filter by date</span>
            <div className="flex items-center rounded-xl border border-slate-200 px-3 py-3 text-slate-500">
              <CalendarDays size={18} className="mr-2" />
              <span>Filter by date</span>
            </div>
          </label>
        </div>

        <div className="grid gap-4 px-6 pb-6 md:grid-cols-[1fr_auto_1fr]">
          <section className="rounded-xl border border-slate-200">
            <header className="border-b border-slate-200 px-4 py-3 text-xl font-semibold text-slate-800">Selected fields</header>
            <div className="p-4">
              <div className="rounded-lg border border-primary/20 bg-primary-tint px-4 py-3 text-xl font-medium text-primary">Order ID</div>
            </div>
          </section>

          <div className="hidden items-center justify-center text-slate-400 md:flex">
            <Upload size={26} />
          </div>

          <section className="rounded-xl border border-slate-200">
            <header className="border-b border-slate-200 px-4 py-3 text-xl font-semibold text-slate-800">Available fields</header>
            <div className="max-h-80 space-y-2 overflow-y-auto p-4">
              {['Payment status', 'Shipping status', 'SKU', 'Total quantity', 'Vendor', 'Tracking number'].map((item) => (
                <div key={item} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-xl text-slate-700">{item}</div>
              ))}
            </div>
          </section>
        </div>

        <footer className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-xl bg-primary px-6 py-2.5 text-xl font-semibold text-white hover:bg-primary-hover">Cancel</button>
          <button
            type="button"
            onClick={() => {
              onExport()
              onClose()
            }}
            className="rounded-xl bg-primary px-6 py-2.5 text-xl font-semibold text-white hover:bg-primary-hover"
          >
            Export
          </button>
        </footer>
      </article>
    </div>
  )
}

function MassOperationsModal({ open, onClose }) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <article className="w-full max-w-6xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-2xl font-semibold text-slate-900">Mass operations</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X size={22} />
          </button>
        </header>

        <div className="grid gap-0 md:grid-cols-2">
          <section className="border-r border-slate-200 p-6">
            <div className="rounded-lg border border-blue-200 bg-primary-tint px-4 py-3 text-sm font-medium text-primary">
              Write the refs of the orders to edit below (separated with ',' or one on each line).
            </div>

            <textarea rows={5} className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700" />

            <div className="mt-4 flex flex-wrap gap-2">
              {['Fulfill', 'Unfulfill', 'Mark as paid', 'Mark as unpaid'].map((item) => (
                <button key={item} type="button" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">{item}</button>
              ))}
              <button type="button" onClick={onClose} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">Cancel</button>
            </div>
          </section>

          <section className="p-6">
            <div className="rounded-lg border border-blue-200 bg-primary-tint px-4 py-3 text-sm font-medium text-primary">
              Or import a csv file in order to fulfill a list of orders with their tracking codes.
            </div>

            <div className="mt-4 grid place-items-center rounded-xl border border-slate-200 p-10 text-slate-500">
              <Upload size={44} className="mb-2" />
              <p className="text-xl">Choose file to upload</p>
            </div>

            <input placeholder="Refs" className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            <input placeholder="Tracking codes" className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />

            <label className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-slate-600">
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" />
              Ignore first line
            </label>

            <button type="button" className="mt-4 rounded-xl bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-hover">Fulfill</button>
          </section>
        </div>
      </article>
    </div>
  )
}

function AbandonedCartsDashboard() {
  const [tab, setTab] = useState('dashboard')
  const tabs = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'abandoned', label: 'Abandoned carts' },
    { key: 'settings', label: 'Settings' },
  ]

  const stats = [
    'Recovered revenue',
    'Total sent emails',
    'Recovered orders',
    'Total links clicks',
    'Click through rate',
    'Conversion rate',
  ]

  return (
    <article className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-8 border-b border-slate-200 px-6">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`border-b-2 py-4 text-xl transition ${tab === item.key ? 'border-primary font-semibold text-primary' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 p-6 md:grid-cols-2">
        {stats.map((label) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-6">
            <span className="mb-3 inline-grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-primary">
              <BarChart3 size={16} />
            </span>
            <p className="text-xl text-slate-500">{label}</p>
            <p className="mt-3 text-4xl font-semibold text-slate-900">0{label.includes('rate') ? ' %' : ''}</p>
          </div>
        ))}
      </div>
    </article>
  )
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
  const [showExportModal, setShowExportModal] = useState(false)
  const [showMassModal, setShowMassModal] = useState(false)
  const isFiltered = Boolean(filters.searchOrders || filters.searchProducts || filters.confirmationStatus || filters.status)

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
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{isAbandoned ? 'Abandoned carts' : title}</h1>
      </div>

      {isAbandoned ? <AbandonedCartsDashboard /> : null}

      {!isAbandoned ? (
      <>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1fr_1fr_1fr_auto_auto]">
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
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Filter
          </button>

          {isFiltered ? (
            <button
              type="button"
              onClick={() => {
                const emptyFilters = { searchOrders: '', searchProducts: '', confirmationStatus: '', status: '' }
                setFilters(emptyFilters)
                setAppliedFilters(emptyFilters)
              }}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Clear
            </button>
          ) : null}
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full border-collapse overflow-hidden rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <span className="inline-flex items-center gap-1">Ref <ChevronsUpDown size={14} className="text-slate-400" /></span>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <span className="inline-flex items-center gap-1">Creation date <ChevronsUpDown size={14} className="text-slate-400" /></span>
                </th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Confirmation status</th>
                <th className="px-4 py-3 font-semibold">Payment status</th>
                <th className="px-4 py-3 font-semibold">Shipping status</th>
                <th className="px-4 py-3 font-semibold">
                  <span className="inline-flex items-center gap-1">Total <ChevronsUpDown size={14} className="text-slate-400" /></span>
                </th>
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

              {!loading && orders.map((order, index) => (
                <tr key={order.id} className={`border-t border-slate-100 text-slate-700 ${index % 2 === 1 ? 'bg-[repeating-linear-gradient(-45deg,#f8fafc,#f8fafc_10px,#f1f5f9_10px,#f1f5f9_20px)]' : 'bg-white'}`}>
                  <td className="px-4 py-3 font-semibold text-primary">{order.reference}</td>
                  <td className="px-4 py-3">{formatDate(order.creationDate)}</td>
                  <td className="px-4 py-3">{order.customer || '-'}</td>
                  <td className="px-4 py-3">
                    <button type="button" className={`inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1 ${statusBadgeClass(order.confirmationStatus)}`}>
                      <span className={`h-2.5 w-2.5 rounded-full ${statusDotClass(order.confirmationStatus)}`} />
                      {order.confirmationStatus}
                      <ChevronDown size={14} className="text-slate-500" />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" className={`inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1 ${statusBadgeClass(order.paymentStatus)}`}>
                      <span className={`h-2.5 w-2.5 rounded-full ${statusDotClass(order.paymentStatus)}`} />
                      {order.paymentStatus}
                      <ChevronDown size={14} className="text-slate-500" />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" className={`inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1 ${statusBadgeClass(order.shippingStatus)}`}>
                      <span className={`h-2.5 w-2.5 rounded-full ${statusDotClass(order.shippingStatus)}`} />
                      {order.shippingStatus}
                      <ChevronDown size={14} className="text-slate-500" />
                    </button>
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
          onClick={() => setShowMassModal(true)}
          className="rounded-xl border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Mass operations
        </button>

        <button
          type="button"
          onClick={() => setShowExportModal(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Download size={16} />
          Export
        </button>

        <button
          type="button"
          onClick={() => navigate(`/dashboard/stores/${storeId}/orders/new`)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add an order
        </button>
      </div>
      </>
      ) : null}

      <ExportOrdersModal open={showExportModal} onClose={() => setShowExportModal(false)} onExport={exportOrders} />
      <MassOperationsModal open={showMassModal} onClose={() => setShowMassModal(false)} />
    </section>
  )
}


