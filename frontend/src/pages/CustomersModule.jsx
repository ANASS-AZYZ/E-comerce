import { Download, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function PageCard({ children }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">{children}</article>
}

function AllCustomersView({ storeId }) {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ search: '' })
  const [applied, setApplied] = useState({ search: '' })
  const isFiltered = Boolean(filters.search)

  const rows = [
    { id: 1, fullName: 'nabil', phone: '0614452688', createdAt: '2024-09-19 10:32:02' },
    { id: 2, fullName: 'ANASS', phone: '0600371408', createdAt: '2024-09-15 02:14:50' },
    { id: 3, fullName: 'ANASS AZYZ', phone: '-', createdAt: '2024-09-15 01:47:36' },
    { id: 4, fullName: 'ANASS AZYZ', phone: '-', createdAt: '2024-09-06 21:55:20' },
  ]

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (!applied.search) {
        return true
      }
      const term = applied.search.toLowerCase()
      return item.fullName.toLowerCase().includes(term) || item.phone.toLowerCase().includes(term)
    })
  }, [applied.search])

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Customers</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              value={filters.search}
              onChange={(event) => setFilters({ search: event.target.value })}
              className="w-full text-sm text-slate-700 outline-none"
              placeholder="Start typing to search for customers"
            />
          </div>

          <button type="button" onClick={() => setApplied(filters)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Search</button>

          {isFiltered ? (
            <button
              type="button"
              onClick={() => {
                const empty = { search: '' }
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
                <th className="px-4 py-3 font-semibold">Full name</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-primary">{item.fullName}</td>
                  <td className="px-4 py-3"><span className="rounded-md bg-slate-100 px-3 py-1">{item.phone}</span></td>
                  <td className="px-4 py-3">{item.createdAt}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Pencil size={16} /></button>
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          <Download size={16} />
          Export
        </button>
        <button
          type="button"
          onClick={() => navigate(`/dashboard/stores/${storeId}/customers/new`)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add a customer
        </button>
      </div>
    </section>
  )
}

function NewCustomerView() {
  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Create customer</h1>

      <PageCard>
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Customer overview</h2>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">First name</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Last name</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Country</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Region</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">City</span>
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
        </div>

        <label className="mt-4 block max-w-md">
          <span className="mb-2 block text-sm font-medium text-slate-700">Phone number</span>
          <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
        </label>

        <label className="mt-4 block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Notes</span>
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

export default function CustomersModule({ storeId, section = 'all' }) {
  if (section === 'new') {
    return <NewCustomerView />
  }

  return <AllCustomersView storeId={storeId} />
}

