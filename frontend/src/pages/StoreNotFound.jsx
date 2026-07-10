import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Store, AlertTriangle } from 'lucide-react'

export default function StoreNotFound() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setVisible(true), 50)
    return () => clearTimeout(id)
  }, [])

  return (
    <div
      className={`flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 px-6 text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
    >
      <div className="relative">
        <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-blue-200/40 to-indigo-200/40 blur-2xl" />
        <div className="relative grid h-28 w-28 place-items-center rounded-full bg-white shadow-xl ring-1 ring-slate-200/60">
          <div className="relative">
            <Store size={44} className="text-slate-300" />
            <div className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-amber-100 ring-2 ring-white">
              <AlertTriangle size={14} className="text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      <h1 className="mt-8 text-5xl font-extrabold tracking-tight text-slate-900">
        Store Not Found
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-slate-500">
        The store you're looking for doesn't exist or may have been removed. Double-check the URL and try again.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:shadow-xl hover:shadow-blue-500/30 hover:brightness-110"
        >
          Go to Homepage
        </Link>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Go Back
        </button>
      </div>

      <p className="mt-12 text-xs text-slate-400">Error 404 - Page not found</p>
    </div>
  )
}
