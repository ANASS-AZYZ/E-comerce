import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Check, Eye, ImagePlus, Package, Pencil, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, formatMoney } from '../services/currency'

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  sku: '',
  price: '0',
  compareAtPrice: '',
  stock: '0',
  category: 'Featured',
  categoryId: '',
  status: 'Active',
  bestSelling: false,
  featured: false,
}

function PageCard({ children }) {
  return <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">{children}</article>
}

function authHeaders() {
  const token = localStorage.getItem('storey_token')
  return token ? { Authorization: `Bearer ${token}` } : null
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

function imagePlaceholder(name) {
  return `https://placehold.co/300x300/e0ecff/1d4ed8?text=${encodeURIComponent((name || 'Product').slice(0, 18))}`
}

function statusClass(status) {
  const normalized = (status || '').toLowerCase()
  if (normalized === 'active') return 'bg-emerald-100 text-emerald-700'
  if (normalized === 'draft') return 'bg-slate-100 text-slate-700'
  return 'bg-red-100 text-red-700'
}

const EMPTY_CATEGORY = {
  name: '',
  slug: '',
  description: '',
  status: 'Active',
  imageFile: null,
  imagePreview: '',
  removeImage: false,
}

function slugify(value) {
  const slug = (value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return slug || 'category'
}

function imageSrc(value) {
  if (!value) return ''
  if (value.startsWith('blob:') || value.startsWith('http://') || value.startsWith('https://')) return value
  return `${API_BASE_URL}${value}`
}

function categoryPlaceholder(name) {
  return `https://placehold.co/240x160/e0ecff/1d4ed8?text=${encodeURIComponent((name || 'Category').slice(0, 18))}`
}

function ProductForm({ storeId, productId, currency, onSaved, onCancel }) {
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [categories, setCategories] = useState([])
  const [images, setImages] = useState([])
  const [removedImageIds, setRemovedImageIds] = useState([])
  const [removedLegacyImage, setRemovedLegacyImage] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const editing = Boolean(productId && productId !== 'new')

  useEffect(() => {
    const headers = authHeaders()
    if (!headers || !storeId) return
    axios
      .get(`${API_BASE_URL}/api/stores/${storeId}/categories`, { headers })
      .then((response) => {
        const activeCategories = Array.isArray(response.data) ? response.data.filter((category) => category.active) : []
        setCategories(activeCategories)
      })
      .catch(() => setError('Unable to load categories.'))
  }, [storeId])

  useEffect(() => {
    const headers = authHeaders()
    if (!headers || !editing) return
    axios
      .get(`${API_BASE_URL}/api/stores/${storeId}/products/${productId}`, { headers })
      .then((response) => {
        const product = response.data || {}
        setForm({
          name: product.name || '',
          description: product.description || '',
          sku: product.sku || '',
          price: String(product.price ?? 0),
          compareAtPrice: product.compareAtPrice == null ? '' : String(product.compareAtPrice),
          stock: String(product.stock ?? 0),
          category: product.category || 'Featured',
          categoryId: product.categoryId ? String(product.categoryId) : '',
          status: product.status === 'Out of stock' ? 'Active' : (product.status || 'Active'),
          bestSelling: Boolean(product.bestSelling),
          featured: Boolean(product.featured),
        })
        const gallery = Array.isArray(product.images) ? product.images : []
        setImages(gallery.map((image, index) => ({
          key: `existing-${image.id || index}`,
          id: image.id,
          url: image.imageUrl,
          preview: image.imageUrl,
          existing: true,
        })))
      })
      .catch(() => setError('Unable to load product.'))
  }, [editing, productId, storeId])

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))
  const validateImage = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return 'Product images must be JPG, JPEG, PNG, or WEBP.'
    }
    if (file.size > 5 * 1024 * 1024) {
      return 'Each product image must be 5MB or smaller.'
    }
    return ''
  }

  const addFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (files.length === 0) return
    const nextImages = []
    for (const file of files) {
      const validationError = validateImage(file)
      if (validationError) {
        setError(validationError)
        return
      }
      nextImages.push({
        key: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        existing: false,
      })
    }
    setError('')
    setImages((current) => [...current, ...nextImages])
  }

  const removeProductImage = (image) => {
    if (image.id) {
      setRemovedImageIds((current) => [...current, image.id])
    } else if (image.existing) {
      setRemovedLegacyImage(true)
    }
    setImages((current) => current.filter((item) => item.key !== image.key))
  }

  const replaceProductImage = (image, file) => {
    if (!file) return
    const validationError = validateImage(file)
    if (validationError) {
      setError(validationError)
      return
    }
    if (image.id) {
      setRemovedImageIds((current) => [...current, image.id])
    } else if (image.existing) {
      setRemovedLegacyImage(true)
    }
    setImages((current) => current.map((item) => (
      item.key === image.key
        ? { key: `${file.name}-${file.lastModified}-${Math.random()}`, file, preview: URL.createObjectURL(file), existing: false }
        : item
    )))
  }

  const handleDrop = (event) => {
    event.preventDefault()
    addFiles(event.dataTransfer.files)
  }

  const save = async () => {
    const headers = authHeaders()
    if (!headers) return
    if (!form.categoryId) {
      setError('Please select a category')
      return
    }
    setSaving(true)
    setUploadProgress(0)
    setError('')
    try {
      const payload = new FormData()
      payload.append('name', form.name)
      payload.append('sku', form.sku)
      payload.append('description', form.description || '')
      payload.append('categoryId', form.categoryId)
      payload.append('category', categories.find((category) => String(category.id) === String(form.categoryId))?.name || form.category || 'Featured')
      payload.append('price', String(Number(form.price || 0)))
      if (form.compareAtPrice !== '') {
        payload.append('compareAtPrice', String(Number(form.compareAtPrice)))
      }
      payload.append('stock', String(Number(form.stock || 0)))
      payload.append('status', form.status)
      payload.append('bestSelling', String(Boolean(form.bestSelling)))
      payload.append('featured', String(Boolean(form.featured)))
      removedImageIds.forEach((id) => payload.append('removeImageIds', String(id)))
      payload.append('removeAllImages', String(removedLegacyImage && removedImageIds.length === 0))
      images.filter((image) => image.file).forEach((image) => payload.append('images', image.file))
      const requestConfig = {
        headers,
        onUploadProgress: (event) => {
          if (event.total) {
            setUploadProgress(Math.round((event.loaded * 100) / event.total))
          }
        },
      }
      if (editing) {
        await axios.put(`${API_BASE_URL}/api/stores/${storeId}/products/${productId}`, payload, requestConfig)
      } else {
        await axios.post(`${API_BASE_URL}/api/stores/${storeId}/products`, payload, requestConfig)
      }
      onSaved()
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to save product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{editing ? 'Edit product' : 'Create product'}</h1>
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <PageCard>
          <div className="grid gap-3 md:grid-cols-2">
            <input value={form.name} onChange={(event) => update('name', event.target.value)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Product name" />
            <input value={form.sku} onChange={(event) => update('sku', event.target.value)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="SKU" />
          </div>
          <textarea value={form.description} onChange={(event) => update('description', event.target.value)} rows={6} className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Description" />
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <input type="number" min="0" value={form.price} onChange={(event) => update('price', event.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm" placeholder={`Price (${currency})`} />
            <input type="number" min="0" value={form.compareAtPrice} onChange={(event) => update('compareAtPrice', event.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm" placeholder="Compare price" />
            <input type="number" min="0" value={form.stock} onChange={(event) => update('stock', event.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm" placeholder="Stock" />
            <label className="grid gap-1 text-xs font-semibold text-slate-600">
              Category
              <select
                value={form.categoryId}
                onChange={(event) => {
                  const selected = categories.find((category) => String(category.id) === event.target.value)
                  setForm((prev) => ({ ...prev, categoryId: event.target.value, category: selected?.name || '' }))
                }}
                className="rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal text-slate-700"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-3">
              <label className="text-sm font-semibold text-slate-700">Product images</label>
              <span className="text-xs font-semibold text-slate-500">First image is the main image</span>
            </div>
            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              className="mt-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center"
            >
              <ImagePlus className="mx-auto text-primary" size={42} />
              <p className="mt-3 text-base font-semibold text-slate-800">Upload Product Image</p>
              <p className="mt-1 text-sm text-slate-500">Drag and drop images here, or browse from your computer.</p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
                <Upload size={16} />
                Browse Files
                <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => addFiles(event.target.files)} />
              </label>
              <p className="mt-3 text-xs text-slate-500">JPG, JPEG, PNG or WEBP. Max 5MB per image.</p>
            </div>
            {images.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {images.map((image, index) => (
                  <div key={image.key} className="rounded-xl border border-slate-200 bg-white p-2">
                    <div className="relative overflow-hidden rounded-lg">
                      {index === 0 ? <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-1 text-xs font-semibold text-white">Main</span> : null}
                      <img src={imageSrc(image.preview)} alt="" className="h-36 w-full object-cover" />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        Replace
                        <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => replaceProductImage(image, event.target.files?.[0])} />
                      </label>
                      <button type="button" onClick={() => removeProductImage(image)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </PageCard>
        <div className="space-y-4">
          <PageCard>
            <h3 className="text-2xl font-semibold text-slate-900">Publishing</h3>
            <select value={form.status} onChange={(event) => update('status', event.target.value)} className="mt-4 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
              <option>Active</option>
              <option>Draft</option>
            </select>
          </PageCard>
          <PageCard>
            <h3 className="text-2xl font-semibold text-slate-900">Storefront</h3>
            <label className="mt-4 flex items-center gap-3 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={form.bestSelling} onChange={(event) => update('bestSelling', event.target.checked)} className="h-4 w-4 accent-primary" />
              Best selling
            </label>
            <label className="mt-3 flex items-center gap-3 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} className="h-4 w-4 accent-primary" />
              Featured
            </label>
          </PageCard>
          {images[0] ? <img src={imageSrc(images[0].preview)} alt="" className="h-56 w-full rounded-xl object-cover" /> : null}
        </div>
      </div>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      {saving ? (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress || 8}%` }} />
        </div>
      ) : null}
      <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-70">
            <Upload size={16} />
            {saving ? 'Saving...' : 'Save product'}
          </button>
        </div>
      </div>
    </section>
  )
}

function AllProductsView({ storeId, currency }) {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [applied, setApplied] = useState({ search: '', status: '' })
  const [error, setError] = useState('')
  const headers = useMemo(() => authHeaders(), [])

  const fetchProducts = useCallback(async () => {
    if (!headers || !storeId) return
    try {
      const response = await axios.get(`${API_BASE_URL}/api/stores/${storeId}/products`, { headers, params: applied })
      setProducts(Array.isArray(response.data) ? response.data : [])
      setError('')
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to load products.')
    }
  }, [applied, headers, storeId])

  useEffect(() => { fetchProducts() }, [fetchProducts])
  useEffect(() => {
    const timeout = window.setTimeout(() => setApplied(filters), 250)
    return () => window.clearTimeout(timeout)
  }, [filters])

  const deleteProduct = async (product) => {
    if (!headers || !window.confirm(`Delete ${product.name}?`)) return
    await axios.delete(`${API_BASE_URL}/api/stores/${storeId}/products/${product.id}`, { headers })
    fetchProducts()
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Products</h1>
      <PageCard>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input value={filters.search} onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))} placeholder="Search by name, SKU, category" className="w-full text-sm text-slate-700 outline-none" />
          </div>
          <select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
            <option value="">Status filters</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Out of stock">Out of stock</option>
            <option value="Best selling">Best selling</option>
            <option value="Featured">Featured</option>
          </select>
          <button type="button" onClick={() => setApplied(filters)} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Filter</button>
        </div>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Image</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Creation date</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td className="px-4 py-6 text-slate-500" colSpan={8}>No products found.</td></tr>
              ) : products.map((product) => (
                <tr key={product.id} className="border-t border-slate-100">
                  <td className="px-4 py-3"><img src={imageSrc(product.imageUrl) || imagePlaceholder(product.name)} alt="" className="h-12 w-12 rounded-lg object-cover" /></td>
                  <td className="px-4 py-3 font-semibold text-primary">{product.name}</td>
                  <td className="px-4 py-3">{product.sku}</td>
                  <td className="px-4 py-3">{formatMoney(product.price, currency)}</td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(product.status)}`}>{product.status}</span></td>
                  <td className="px-4 py-3">{formatDate(product.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => navigate(`/dashboard/stores/${storeId}/products/${product.id}`)} className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Pencil size={16} /></button>
                      <button type="button" onClick={() => deleteProduct(product)} className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
      <div className="mt-5 flex justify-end">
        <button type="button" onClick={() => navigate(`/dashboard/stores/${storeId}/products/new`)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          <Plus size={16} />
          Add a product
        </button>
      </div>
    </section>
  )
}

function CategoriesView({ storeId }) {
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_CATEGORY)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const headers = useMemo(() => authHeaders(), [])

  const fetchCategories = useCallback(async () => {
    if (!headers || !storeId) return
    try {
      const response = await axios.get(`${API_BASE_URL}/api/stores/${storeId}/categories`, { headers })
      setCategories(Array.isArray(response.data) ? response.data : [])
      setError('')
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to load categories.')
    }
  }, [headers, storeId])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_CATEGORY)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setForm({
      name: category.name || '',
      slug: category.slug || slugify(category.name),
      description: category.description || '',
      status: category.active ? 'Active' : 'Draft',
      imageFile: null,
      imagePreview: category.imageUrl || '',
      removeImage: false,
    })
    setError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
    setForm(EMPTY_CATEGORY)
    setSaving(false)
  }

  const updateName = (value) => {
    setForm((prev) => ({ ...prev, name: value, slug: slugify(value) }))
  }

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const selectImage = (file) => {
    if (!file) return
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Category image must be jpg, jpeg, png, or webp.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Category image must be 5MB or smaller.')
      return
    }
    setError('')
    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
      removeImage: false,
    }))
  }

  const removeImage = () => {
    setForm((prev) => ({ ...prev, imageFile: null, imagePreview: '', removeImage: true }))
  }

  const save = async () => {
    if (!headers) return
    setSaving(true)
    setError('')
    try {
      const payload = new FormData()
      payload.append('name', form.name)
      payload.append('slug', form.slug || slugify(form.name))
      payload.append('description', form.description || '')
      payload.append('status', form.status)
      payload.append('active', String(form.status === 'Active'))
      payload.append('removeImage', String(form.removeImage))
      if (form.imageFile) {
        payload.append('image', form.imageFile)
      }
      const requestConfig = { headers }
      if (editing) {
        await axios.put(`${API_BASE_URL}/api/stores/${storeId}/categories/${editing.id}`, payload, requestConfig)
      } else {
        await axios.post(`${API_BASE_URL}/api/stores/${storeId}/categories`, payload, requestConfig)
      }
      closeModal()
      fetchCategories()
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to save category.')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!headers || !deleteTarget) return
    try {
      await axios.delete(`${API_BASE_URL}/api/stores/${storeId}/categories/${deleteTarget.id}`, { headers })
      setDeleteTarget(null)
      fetchCategories()
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to delete category.')
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Categories</h1>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          <Plus size={16} />
          Add category
        </button>
      </div>
      <PageCard>
        {error && !modalOpen ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Creation date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>No categories yet.</td></tr>
              ) : categories.map((category) => (
                <tr key={category.id} className="border-t border-slate-100">
                  <td className="px-4 py-3"><img src={imageSrc(category.imageUrl) || categoryPlaceholder(category.name)} alt="" className="h-14 w-20 rounded-lg object-cover" /></td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-primary">{category.name}</p>
                    <p className="text-xs text-slate-500">{category.slug}</p>
                  </td>
                  <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(category.active ? 'Active' : 'Draft')}`}>{category.active ? 'Active' : 'Draft'}</span></td>
                  <td className="px-4 py-3">{formatDate(category.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(category)} className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Pencil size={16} /></button>
                      <button type="button" onClick={() => setDeleteTarget(category)} className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">{editing ? 'Edit category' : 'Create category'}</h2>
                <p className="mt-1 text-sm text-slate-500">Categories belong only to this active store.</p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><X size={18} /></button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Category name
                <input value={form.name} onChange={(event) => updateName(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal" placeholder="Gaming laptops" />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Slug
                <input value={form.slug} readOnly className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-normal text-slate-600" />
              </label>
            </div>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Description
              <textarea value={form.description} onChange={(event) => update('description', event.target.value)} rows={4} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal" placeholder="Describe this category" />
            </label>

            <label className="mt-4 block text-sm font-semibold text-slate-700">
              Status
              <select value={form.status} onChange={(event) => update('status', event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal">
                <option>Active</option>
                <option>Draft</option>
              </select>
            </label>

            <div className="mt-4 rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-700">Category image</p>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="grid h-36 w-full place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 sm:w-56">
                  {form.imagePreview ? (
                    <img src={imageSrc(form.imagePreview)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlus size={36} className="text-slate-400" />
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
                    <Upload size={16} />
                    Upload image
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => selectImage(event.target.files?.[0])} />
                  </label>
                  <button type="button" onClick={removeImage} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Remove image</button>
                  <p className="basis-full text-xs text-slate-500">JPG, JPEG, PNG or WEBP. Max 5MB.</p>
                </div>
              </div>
            </div>

            {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={save} disabled={saving} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-70">{saving ? 'Saving...' : editing ? 'Save changes' : 'Create category'}</button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-slate-900">Delete category?</h2>
            <p className="mt-2 text-sm text-slate-500">This removes {deleteTarget.name} from the dashboard and public store.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function InventoryView({ storeId }) {
  const [products, setProducts] = useState([])
  const headers = useMemo(() => authHeaders(), [])
  const fetchProducts = useCallback(async () => {
    if (!headers || !storeId) return
    const response = await axios.get(`${API_BASE_URL}/api/stores/${storeId}/products`, { headers })
    setProducts(Array.isArray(response.data) ? response.data : [])
  }, [headers, storeId])
  useEffect(() => { fetchProducts() }, [fetchProducts])

  const updateStock = async (product, stock) => {
    await axios.put(`${API_BASE_URL}/api/stores/${storeId}/products/${product.id}`, { ...product, stock: Number(stock) }, { headers })
    fetchProducts()
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Inventory</h1>
      <PageCard>
        <div className="overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700"><tr><th className="px-4 py-3">Product name</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Current stock</th><th className="px-4 py-3">Stock status</th><th className="px-4 py-3">Update stock</th></tr></thead>
            <tbody>
              {products.length === 0 ? <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>No inventory yet.</td></tr> : products.map((product) => (
                <tr key={product.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-primary">{product.name}</td>
                  <td className="px-4 py-3">{product.sku}</td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3">{product.stock <= 0 ? 'Out of stock' : product.stock < 5 ? 'Low stock' : 'In stock'}</td>
                  <td className="px-4 py-3"><input type="number" min="0" defaultValue={product.stock} onBlur={(event) => updateStock(product, event.target.value)} className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 ? (
          <div className="mt-12 flex flex-col items-center text-center">
            <div className="grid h-32 w-32 place-items-center rounded-full bg-primary-tint text-primary"><Package size={56} /></div>
            <p className="mt-5 text-2xl font-semibold text-slate-900">Keep track of your inventory</p>
          </div>
        ) : null}
      </PageCard>
    </section>
  )
}

function stars(rating) {
  return Array.from({ length: 5 }, (_, index) => (
    <Star key={index} size={16} fill={index < rating ? 'currentColor' : 'none'} className={index < rating ? 'text-amber-400' : 'text-slate-300'} />
  ))
}

function ReviewsView({ storeId }) {
  const [reviews, setReviews] = useState([])
  const [filters, setFilters] = useState({ search: '', rating: '', status: '' })
  const [selectedReview, setSelectedReview] = useState(null)
  const [error, setError] = useState('')
  const headers = useMemo(() => authHeaders(), [])

  const fetchReviews = useCallback(async () => {
    if (!headers || !storeId) return
    try {
      const response = await axios.get(`${API_BASE_URL}/api/stores/${storeId}/reviews`, { headers, params: filters })
      setReviews(Array.isArray(response.data) ? response.data : [])
      setError('')
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to load reviews.')
    }
  }, [filters, headers, storeId])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  const updateStatus = async (review, action) => {
    await axios.put(`${API_BASE_URL}/api/stores/${storeId}/reviews/${review.id}/${action}`, {}, { headers })
    fetchReviews()
  }

  const deleteReview = async (review) => {
    if (!window.confirm(`Delete review from ${review.customerName}?`)) return
    await axios.delete(`${API_BASE_URL}/api/stores/${storeId}/reviews/${review.id}`, { headers })
    fetchReviews()
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Reviews</h1>
      <PageCard>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input value={filters.search} onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))} placeholder="Search product, customer, comment" className="w-full text-sm text-slate-700 outline-none" />
          </div>
          <select value={filters.rating} onChange={(event) => setFilters((prev) => ({ ...prev, rating: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
          </select>
          <select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
            <option value="">All statuses</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full rounded-xl border border-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Creation date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-6 text-slate-500">No reviews found.</td></tr>
              ) : reviews.map((review) => (
                <tr key={review.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={imageSrc(review.productImageUrl) || imagePlaceholder(review.productName)} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <span className="font-semibold text-primary">{review.productName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">{review.customerName}</p>
                    <p className="text-xs text-slate-500">{review.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3"><div className="flex">{stars(review.rating)}</div></td>
                  <td className="max-w-xs truncate px-4 py-3">{review.comment}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(review.status)}`}>{review.status}</span></td>
                  <td className="px-4 py-3">{formatDate(review.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setSelectedReview(review)} className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Eye size={16} /></button>
                      <button type="button" onClick={() => updateStatus(review, 'approve')} className="rounded-full border border-slate-200 p-2 text-emerald-600 hover:bg-emerald-50"><Check size={16} /></button>
                      <button type="button" onClick={() => updateStatus(review, 'reject')} className="rounded-full border border-slate-200 p-2 text-amber-600 hover:bg-amber-50"><X size={16} /></button>
                      <button type="button" onClick={() => deleteReview(review)} className="rounded-full border border-slate-200 p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
      {selectedReview ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">Review details</h2>
              <button type="button" onClick={() => setSelectedReview(null)} className="rounded-full border border-slate-200 p-2"><X size={16} /></button>
            </div>
            <p className="mt-4 font-semibold text-primary">{selectedReview.productName}</p>
            <p className="mt-2 text-sm text-slate-600">{selectedReview.customerName} · {selectedReview.customerEmail}</p>
            <div className="mt-3 flex">{stars(selectedReview.rating)}</div>
            <p className="mt-4 whitespace-pre-wrap text-slate-700">{selectedReview.comment}</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default function ProductsModule({ storeId, section = 'all', currency = DEFAULT_CURRENCY }) {
  const navigate = useNavigate()
  if (section === 'new') {
    return <ProductForm storeId={storeId} currency={currency} onSaved={() => navigate(`/dashboard/stores/${storeId}/products`)} onCancel={() => navigate(`/dashboard/stores/${storeId}/products`)} />
  }
  if (section && !['all', 'categories', 'reviews', 'inventory'].includes(section)) {
    return <ProductForm storeId={storeId} productId={section} currency={currency} onSaved={() => navigate(`/dashboard/stores/${storeId}/products`)} onCancel={() => navigate(`/dashboard/stores/${storeId}/products`)} />
  }
  if (section === 'categories') return <CategoriesView storeId={storeId} />
  if (section === 'reviews') return <ReviewsView storeId={storeId} />
  if (section === 'inventory') return <InventoryView storeId={storeId} />
  return <AllProductsView storeId={storeId} currency={currency} />
}
