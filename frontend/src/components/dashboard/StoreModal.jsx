import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

export default function StoreModal({ open, onClose, onCreate }) {
  const [storeName, setStoreName] = useState('')
  const [storeDescription, setStoreDescription] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) {
      setStoreName('')
      setStoreDescription('')
      setError('')
    }
  }, [open])

  if (!open) {
    return null
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!storeName.trim()) {
      setError('Store name is required.')
      return
    }

    onCreate({
      name: storeName.trim(),
      description: storeDescription.trim(),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/45 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">Create new store</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Store Name</span>
            <input
              type="text"
              value={storeName}
              onChange={(event) => {
                setStoreName(event.target.value)
                setError('')
              }}
              placeholder="Enter your store name"
              className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">Store Description</span>
            <textarea
              value={storeDescription}
              onChange={(event) => setStoreDescription(event.target.value)}
              rows={4}
              placeholder="Describe your store"
              className="mt-2 w-full resize-none rounded-xl border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Create Store
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
