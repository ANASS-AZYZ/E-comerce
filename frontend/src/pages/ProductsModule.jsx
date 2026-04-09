import { useMemo, useRef, useState } from 'react'
import {
  CalendarDays,
  Camera,
  Eye,
  ImagePlus,
  Link as LinkIcon,
  List,
  Package,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${checked ? 'bg-primary' : 'bg-slate-200'}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? 'translate-x-6' : 'translate-x-1'}`}
      />
    </button>
  )
}

function Stars({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" onClick={() => onChange(star)} className="text-amber-400">
          <Star size={24} fill={star <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  )
}

function RichTextEditor({ value, onChange, placeholder = 'Type something' }) {
  const editorRef = useRef(null)

  const runCommand = (command, commandValue) => {
    editorRef.current?.focus()
    document.execCommand(command, false, commandValue)
    onChange(editorRef.current?.innerHTML || '')
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-2 py-2">
        <button type="button" onClick={() => runCommand('bold')} className="rounded px-2 py-1 text-sm font-semibold hover:bg-slate-100">B</button>
        <button type="button" onClick={() => runCommand('italic')} className="rounded px-2 py-1 text-sm italic hover:bg-slate-100">I</button>
        <button type="button" onClick={() => runCommand('underline')} className="rounded px-2 py-1 text-sm underline hover:bg-slate-100">U</button>
        <button type="button" onClick={() => runCommand('insertUnorderedList')} className="rounded px-2 py-1 text-sm hover:bg-slate-100">
          <List size={16} />
        </button>
        <button type="button" onClick={() => runCommand('createLink', '#')} className="rounded px-2 py-1 text-sm hover:bg-slate-100">
          <LinkIcon size={16} />
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        className="min-h-[170px] rounded-b-xl px-4 py-3 text-sm text-slate-700 outline-none"
        data-placeholder={placeholder}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    </div>
  )
}

function PageCard({ children }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">{children}</article>
}

function AllProductsView({ storeId }) {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ query: '', status: '' })
  const [appliedFilters, setAppliedFilters] = useState({ query: '', status: '' })
  const products = [
    { id: 1, name: 'UltraPods Max Wireless Earphones', sku: 'SKU-001', price: 700, status: 'Active', createdAt: '2024-11-10 19:01:50' },
    { id: 2, name: 'Carbon Smart Watch', sku: 'SKU-002', price: 399, status: 'Draft', createdAt: '2024-08-25 03:24:31' },
  ]

  const isFiltered = Boolean(filters.query || filters.status)

  const filtered = useMemo(
    () => products.filter((item) => {
      const matchesQuery = !appliedFilters.query || item.name.toLowerCase().includes(appliedFilters.query.toLowerCase())
      const matchesStatus = !appliedFilters.status || item.status === appliedFilters.status
      return matchesQuery && matchesStatus
    }),
    [products, appliedFilters.query, appliedFilters.status],
  )

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Products</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              value={filters.query}
              onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
              placeholder="Search for products"
              className="w-full text-sm text-slate-700 outline-none"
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
                const empty = { query: '', status: '' }
                setFilters(empty)
                setAppliedFilters(empty)
              }}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-primary">{product.name}</td>
                  <td className="px-4 py-3">{product.sku}</td>
                  <td className="px-4 py-3">{product.price} SAR</td>
                  <td className="px-4 py-3">{product.createdAt}</td>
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

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => navigate(`/dashboard/stores/${storeId}/products/new`)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add a product
        </button>
      </div>
    </section>
  )
}

function NewProductView() {
  const [visibility, setVisibility] = useState(true)
  const [variants, setVariants] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Create product</h1>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <PageCard>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Product name"
          />

          <div className="mt-4 flex rounded-xl border border-slate-200">
            <span className="border-r border-slate-200 px-3 py-3 text-slate-600">https://shop.example/products/</span>
            <input value={slug} readOnly className="w-full px-3 py-3 text-slate-500 outline-none" placeholder="Slug" />
          </div>

          <select className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-slate-700">
            <option>Select a category</option>
          </select>

          <div className="mt-4">
            <RichTextEditor value={description} onChange={setDescription} />
          </div>

          <section className="mt-5 rounded-xl border border-slate-200">
            <header className="border-b border-slate-200 px-4 py-3 text-2xl font-semibold text-slate-900">Pricing</header>
            <div className="grid gap-3 p-4 md:grid-cols-3">
              <input placeholder="Price" className="rounded-xl border border-slate-200 px-3 py-3 text-sm" />
              <input placeholder="Compare at price" className="rounded-xl border border-slate-200 px-3 py-3 text-sm" />
              <input placeholder="Cost price" className="rounded-xl border border-slate-200 px-3 py-3 text-sm" />
            </div>
          </section>

          <section className="mt-5 rounded-xl border border-slate-200">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <h3 className="text-2xl font-semibold text-slate-900">Images</h3>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-hover"><Sparkles size={16} />Generate</button>
                <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-hover"><ImagePlus size={16} />Upload images</button>
                <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-hover"><Video size={16} />Add video link</button>
              </div>
            </header>
            <div className="p-4">
              <div className="rounded-xl border border-blue-200 bg-primary-tint px-4 py-3 text-sm text-primary">
                Note: For best visual appearance, use a product image with size of 800x800.
              </div>
            </div>
          </section>

          <section className="mt-5 rounded-xl border border-slate-200 px-4 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold text-slate-900">Variants</h3>
              <Toggle checked={variants} onChange={setVariants} />
            </div>
          </section>
        </PageCard>

        <div className="space-y-4">
          <PageCard>
            <h3 className="text-3xl font-semibold tracking-tight text-slate-900">Visibility</h3>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5">
              <span className="font-medium text-slate-700">Online store</span>
              <Toggle checked={visibility} onChange={setVisibility} />
            </div>
          </PageCard>

          <PageCard>
            <h3 className="text-3xl font-semibold tracking-tight text-slate-900">Storage details</h3>
            <div className="mt-4 space-y-3">
              <input placeholder="SKU" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
              <input placeholder="Barcode" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
              <input placeholder="Weight" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            </div>
          </PageCard>

          <PageCard>
            <h3 className="text-3xl font-semibold tracking-tight text-slate-900">Category</h3>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Search size={18} className="text-slate-400" />
              <input className="w-full text-sm outline-none" placeholder="Start typing to search" />
            </div>
            <button type="button" className="mt-3 text-2xl font-medium text-primary hover:text-primary-hover">+ Add a new category</button>
          </PageCard>
        </div>
      </div>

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

function CategoriesView({ storeId }) {
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [filters, setFilters] = useState({ query: '' })

  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

  const categories = [
    { id: 1, name: 'Kitchen', visible: true, createdAt: '2024-09-15 00:57:22' },
    { id: 2, name: 'Electronics', visible: true, createdAt: '2024-09-15 00:56:46' },
    { id: 3, name: 'Fashion', visible: true, createdAt: '2024-09-15 00:56:08' },
    { id: 4, name: 'Health and beauty', visible: true, createdAt: '2024-09-15 00:09:14' },
  ]

  const filtered = categories.filter((item) => item.name.toLowerCase().includes(filters.query.toLowerCase()))
  const isFiltered = Boolean(filters.query)

  if (showCreate) {
    return (
      <section>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Create category</h1>

        <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
          <PageCard>
            <label className="block text-sm font-medium text-slate-700">Name</label>
            <input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />

            <label className="mt-4 block text-sm font-medium text-slate-700">Slug</label>
            <div className="mt-2 flex rounded-xl border border-slate-200">
              <span className="border-r border-slate-200 px-3 py-2.5 text-slate-600">https://shop.example/collections/</span>
              <input value={slug} readOnly className="w-full px-3 py-2.5 text-slate-500" placeholder="Enter category slug" />
            </div>

            <label className="mt-4 block text-sm font-medium text-slate-700">Parent category</label>
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Search size={18} className="text-slate-400" />
              <input className="w-full text-sm outline-none" placeholder="Start typing to search for categories" />
            </div>

            <label className="mt-4 block text-sm font-medium text-slate-700">Description</label>
            <textarea rows={6} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </PageCard>

          <div className="space-y-4">
            <PageCard>
              <label className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" />
                <span className="text-xl font-medium text-slate-700">Show on collection page</span>
              </label>
            </PageCard>

            <PageCard>
              <div className="rounded-xl border border-blue-200 bg-primary-tint px-4 py-3 text-sm text-primary">Category thumbnail size (300x300)</div>
              <div className="mt-3 grid place-items-center rounded-xl border border-slate-200 p-8 text-slate-500">
                <Upload size={40} className="mb-2" />
                <p className="text-xl">Choose file to upload</p>
              </div>
            </PageCard>

            <PageCard>
              <h3 className="text-3xl font-semibold tracking-tight text-slate-900">Sorted By</h3>
              <select className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                <option>Manual</option>
                <option>Newest</option>
              </select>
            </PageCard>
          </div>
        </div>

        <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Cancel</button>
            <button type="button" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Save</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Categories (4)</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input value={filters.query} onChange={(event) => setFilters({ query: event.target.value })} placeholder="Search for categories" className="w-full text-sm outline-none" />
          </div>
          <button type="button" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Search</button>
          {isFiltered ? (
            <button
              type="button"
              onClick={() => setFilters({ query: '' })}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Visibility</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary-tint text-primary"><Camera size={18} /></div>
                      <span className="font-semibold text-primary">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="rounded-md bg-emerald-100 px-3 py-1 font-semibold text-emerald-600">Visible</span></td>
                  <td className="px-4 py-3">{item.createdAt}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Eye size={16} /></button>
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

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add a category
        </button>
      </div>
    </section>
  )
}

function ReviewsView() {
  const [showCreate, setShowCreate] = useState(false)
  const [rating, setRating] = useState(5)
  const [description, setDescription] = useState('')
  const [filters, setFilters] = useState({ query: '', status: '' })

  const [items, setItems] = useState([
    {
      id: 1,
      rating: 5,
      active: false,
      fullName: 'Ouma El',
      email: 'elyahyaouioumaima8@gmail.com',
      product: 'UltraPods Max Wireless Earphones',
      createdAt: '2024-11-10 19:01:50',
    },
    {
      id: 2,
      rating: 5,
      active: true,
      fullName: 'Anass Azyz',
      email: 'anassazyz121257@gmail.com',
      product: 'Carbon Smart Watch',
      createdAt: '2024-08-25 03:24:31',
    },
  ])

  const isFiltered = Boolean(filters.query || filters.status)

  const filteredReviews = items.filter((item) => {
    const matchesQuery = !filters.query
      || item.fullName.toLowerCase().includes(filters.query.toLowerCase())
      || item.email.toLowerCase().includes(filters.query.toLowerCase())
      || item.product.toLowerCase().includes(filters.query.toLowerCase())
    const matchesStatus = !filters.status || (filters.status === 'Active' ? item.active : !item.active)
    return matchesQuery && matchesStatus
  })

  if (showCreate) {
    return (
      <section>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Create review</h1>

        <PageCard>
          <div className="grid gap-4 md:grid-cols-3">
            <input placeholder="Email" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            <input placeholder="First name" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            <input placeholder="Last name" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Search size={18} className="text-slate-400" />
              <input placeholder="Search for products" className="w-full text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-slate-600">
              <CalendarDays size={18} />
              <span>Select a date</span>
            </div>
            <div className="rounded-xl border border-slate-200 px-3 py-2.5"><Stars value={rating} onChange={setRating} /></div>
          </div>

          <div className="mt-4">
            <RichTextEditor value={description} onChange={setDescription} placeholder="Type review description" />
          </div>
        </PageCard>

        <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Cancel</button>
            <button type="button" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Save</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Products reviews (2)</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              value={filters.query}
              onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
              placeholder="Search for reviews"
              className="w-full text-sm outline-none"
            />
          </div>
          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="">Status filters</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {isFiltered ? (
            <button
              type="button"
              onClick={() => setFilters({ query: '', status: '' })}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Rating</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Full name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <Stars value={item.rating} onChange={() => {}} />
                  </td>
                  <td className="px-4 py-3">
                    <Toggle
                      checked={item.active}
                      onChange={(next) => {
                        setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, active: next } : row)))
                      }}
                    />
                  </td>
                  <td className="px-4 py-3">{item.fullName}</td>
                  <td className="px-4 py-3">{item.email}</td>
                  <td className="px-4 py-3 font-semibold text-primary">{item.product}</td>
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

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add a review
        </button>
      </div>
    </section>
  )
}

function InventoryView({ storeId }) {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ query: '', status: '' })
  const isFiltered = Boolean(filters.query || filters.status)

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Inventory</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              value={filters.query}
              onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
              placeholder="Start typing to search for inventories"
              className="w-full text-sm outline-none"
            />
          </div>
          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700"
          >
            <option value="">Inventory</option>
            <option value="Low">Low stock</option>
            <option value="Out">Out of stock</option>
          </select>
          <button type="button" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Filter</button>
          {isFiltered ? (
            <button
              type="button"
              onClick={() => setFilters({ query: '', status: '' })}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Orders</th>
                <th className="px-4 py-3 font-semibold">Inventory</th>
                <th className="px-4 py-3 font-semibold">Add quantity</th>
              </tr>
            </thead>
          </table>
        </div>

        <div className="mt-12 flex flex-col items-center text-center">
          <div className="grid h-52 w-52 place-items-center rounded-full bg-primary-tint text-primary">
            <Package size={88} />
          </div>
          <p className="mt-6 text-4xl font-semibold text-slate-900">Keep track of your inventory</p>
          <p className="mt-2 max-w-3xl text-lg text-slate-500">
            When you enable inventory tracking on your products, you can view and adjust their inventory counts here.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/dashboard/stores/${storeId}/products`)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Plus size={16} />
            Go to products
          </button>
        </div>
      </PageCard>
    </section>
  )
}

export default function ProductsModule({ storeId, section = 'all' }) {
  if (section === 'new') {
    return <NewProductView />
  }

  if (section === 'categories') {
    return <CategoriesView storeId={storeId} />
  }

  if (section === 'reviews') {
    return <ReviewsView />
  }

  if (section === 'inventory') {
    return <InventoryView storeId={storeId} />
  }

  return <AllProductsView storeId={storeId} />
}


