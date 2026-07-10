import { CalendarDays, Plus, Search, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { DEFAULT_CURRENCY, formatMoney } from '../services/currency'

function PageCard({ children }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">{children}</article>
}

function AllCouponsView({ storeId, currency }) {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [applied, setApplied] = useState({ search: '', status: '' })
  const isFiltered = Boolean(filters.search || filters.status)

  const rows = [
    { id: 1, code: 'WELCOME10', type: 'Percentage', value: '10%', usageLimit: 200, status: 'Active', createdAt: '2026-04-01 10:11:12' },
    { id: 2, code: 'SPRING50', type: 'Fixed', value: formatMoney(50, currency), usageLimit: 80, status: 'Draft', createdAt: '2026-03-20 12:30:42' },
  ]

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      const matchesSearch = !applied.search || item.code.toLowerCase().includes(applied.search.toLowerCase())
      const matchesStatus = !applied.status || item.status === applied.status
      return matchesSearch && matchesStatus
    })
  }, [applied.search, applied.status])

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Coupons</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              className="w-full text-sm text-slate-700 outline-none"
              placeholder="Search by code"
            />
          </div>

          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="">Status filters</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
          </select>

          <button type="button" onClick={() => setApplied(filters)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Search</button>

          {isFiltered ? (
            <button
              type="button"
              onClick={() => {
                const empty = { search: '', status: '' }
                setFilters(empty)
                setApplied(empty)
              }}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Discount type</th>
                <th className="px-4 py-3 font-semibold">Value</th>
                <th className="px-4 py-3 font-semibold">Usage limit</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-primary">{item.code}</td>
                  <td className="px-4 py-3">{item.type}</td>
                  <td className="px-4 py-3">{item.value}</td>
                  <td className="px-4 py-3">{item.usageLimit}</td>
                  <td className="px-4 py-3">{item.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => navigate(`/dashboard/stores/${storeId}/coupons/new`)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add a coupon
        </button>
      </div>
    </section>
  )
}

function NewCouponView() {
  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Create coupon</h1>

      <PageCard>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Code</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Discount Value</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Discount Type</span>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
              <option>Percentage</option>
              <option>Fixed amount</option>
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Validity period</span>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-slate-500">
              <CalendarDays size={18} />
              <span>Filter by date</span>
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Usage limit</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
        </div>

        <label className="mt-4 block max-w-2xl">
          <span className="mb-2 block text-sm font-medium text-slate-700">Filter by products (optional)</span>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input className="w-full text-sm outline-none" placeholder="Search for products" />
          </div>
        </label>

        <label className="mt-4 block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
          <textarea rows={5} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
        </label>
      </PageCard>

      <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        <div className="flex justify-end">
          <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
            <Upload size={16} />
            Save
          </button>
        </div>
      </div>
    </section>
  )
}

export default function CouponsModule({ storeId, section = 'all', currency = DEFAULT_CURRENCY }) {
  if (section === 'new') {
    return <NewCouponView />
  }

  return <AllCouponsView storeId={storeId} currency={currency} />
}
