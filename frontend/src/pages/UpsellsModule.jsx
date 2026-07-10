import { useMemo, useRef, useState } from 'react'
import { ChevronDown, Link as LinkIcon, List, Plus, Search, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function PageCard({ children }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">{children}</article>
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${checked ? 'bg-primary' : 'bg-slate-200'}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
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
        className="min-h-[180px] rounded-b-xl px-4 py-3 text-sm text-slate-700 outline-none"
        data-placeholder={placeholder}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    </div>
  )
}

function AllUpsellsView({ storeId }) {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [appliedFilters, setAppliedFilters] = useState({ search: '', status: '' })

  const upsells = [
    {
      id: 1,
      name: 'Smart Watch Upsell',
      triggerProduct: 'UltraPods Max Wireless Earphones',
      offerProduct: 'Carbon Smart Watch',
      status: 'Active',
      updatedAt: '2026-04-09 11:45:33',
    },
    {
      id: 2,
      name: 'Phone Case Offer',
      triggerProduct: 'Nova Phone X',
      offerProduct: 'Armor Case',
      status: 'Draft',
      updatedAt: '2026-04-08 18:15:10',
    },
  ]

  const isFiltered = Boolean(filters.search || filters.status)

  const filteredRows = useMemo(() => {
    return upsells.filter((item) => {
      const matchesSearch = !appliedFilters.search || item.name.toLowerCase().includes(appliedFilters.search.toLowerCase())
      const matchesStatus = !appliedFilters.status || item.status === appliedFilters.status
      return matchesSearch && matchesStatus
    })
  }, [appliedFilters.search, appliedFilters.status])

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Up Sells</h1>

      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search for up sells"
              className="w-full text-sm text-slate-700 outline-none"
            />
          </div>

          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="">Filter by status</option>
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
                const empty = { search: '', status: '' }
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
                <th className="px-4 py-3 font-semibold">Upsell name</th>
                <th className="px-4 py-3 font-semibold">If customer buys</th>
                <th className="px-4 py-3 font-semibold">Offer product</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Updated at</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-primary">{item.name}</td>
                  <td className="px-4 py-3">{item.triggerProduct}</td>
                  <td className="px-4 py-3">{item.offerProduct}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{item.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => navigate(`/dashboard/stores/${storeId}/up-sells/new`)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus size={16} />
          Add up sell
        </button>
      </div>
    </section>
  )
}

function ProductSearchInput({ value, onChange, placeholder }) {
  const options = ['UltraPods Max Wireless Earphones', 'Carbon Smart Watch', 'Nova Phone X', 'Armor Case']
  const open = value.trim().length > 0

  return (
    <div>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        <Search size={18} className="text-slate-400" />
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full text-sm text-slate-700 outline-none" />
      </div>
      {open ? (
        <div className="mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          {options
            .filter((item) => item.toLowerCase().includes(value.toLowerCase()))
            .slice(0, 5)
            .map((item) => (
              <button key={item} type="button" onClick={() => onChange(item)} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-primary-tint">
                {item}
              </button>
            ))}
        </div>
      ) : null}
    </div>
  )
}

function NewUpsellView() {
  const [name, setName] = useState('Congrats! You have one more GREAT offer')
  const [triggerProduct, setTriggerProduct] = useState('')
  const [offerProduct, setOfferProduct] = useState('')
  const [description, setDescription] = useState('')
  const [buttonSize, setButtonSize] = useState('Large')
  const [fontSize, setFontSize] = useState('Large')
  const [fontColor, setFontColor] = useState('#FFFFFF')
  const [bgColor, setBgColor] = useState('#1D4ED8')

  return (
    <section>
      <div className="mb-4 rounded-xl border border-blue-200 bg-primary-tint px-4 py-3 text-primary">
        <p className="text-sm font-medium">Note: the one click upsell feature only works on Stripe and cash on delivery payments.</p>
      </div>

      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Create up sell</h1>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[3fr_1fr]">
        <PageCard>
          <label className="block text-sm font-medium text-slate-700">Upsell name</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Enter upsell name"
          />

          <label className="mt-4 block text-sm font-medium text-slate-700">If the customer buys</label>
          <div className="mt-2">
            <ProductSearchInput value={triggerProduct} onChange={setTriggerProduct} placeholder="Search for products" />
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">Show this offer</label>
          <div className="mt-2">
            <ProductSearchInput value={offerProduct} onChange={setOfferProduct} placeholder="Search for upsell offer" />
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">Description</label>
          <div className="mt-2">
            <RichTextEditor value={description} onChange={setDescription} placeholder="Write upsell description" />
          </div>
        </PageCard>

        <PageCard>
          <h3 className="text-2xl font-semibold text-slate-900">Yes button</h3>

          <label className="mt-4 block text-sm font-medium text-slate-700">Title</label>
          <input value="Yes" readOnly className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700" />

          <label className="mt-4 block text-sm font-medium text-slate-700">Button size</label>
          <div className="mt-2 relative">
            <select value={buttonSize} onChange={(event) => setButtonSize(event.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 px-3 py-2.5 pr-10 text-sm text-slate-700">
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">Font size</label>
          <div className="mt-2 relative">
            <select value={fontSize} onChange={(event) => setFontSize(event.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 px-3 py-2.5 pr-10 text-sm text-slate-700">
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">Font Color</label>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
            <input type="color" value={fontColor} onChange={(event) => setFontColor(event.target.value)} className="h-9 w-12 cursor-pointer rounded border border-slate-200" />
            <input value={fontColor} onChange={(event) => setFontColor(event.target.value)} className="w-full text-sm text-slate-700 outline-none" />
          </div>

          <label className="mt-4 block text-sm font-medium text-slate-700">Background color</label>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
            <input type="color" value={bgColor} onChange={(event) => setBgColor(event.target.value)} className="h-9 w-12 cursor-pointer rounded border border-slate-200" />
            <input value={bgColor} onChange={(event) => setBgColor(event.target.value)} className="w-full text-sm text-slate-700 outline-none" />
          </div>
        </PageCard>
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

export default function UpsellsModule({ storeId, section = 'all' }) {
  if (section === 'new') {
    return <NewUpsellView />
  }

  return <AllUpsellsView storeId={storeId} />
}

