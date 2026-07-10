import { ExternalLink, Store } from 'lucide-react'
import { DEFAULT_CURRENCY, formatMoney } from '../../services/currency'
import { Link } from 'react-router-dom'

function StoreLogo({ logo, name, slug }) {
  const letter = (name || slug || 'S').charAt(0).toUpperCase()

  return (
    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-black text-lg font-semibold text-white">
      {logo ? <img src={logo} alt="" className="h-full w-full rounded-full object-cover" /> : letter}
    </div>
  )
}

function StatusBadge({ isPaid }) {
  if (isPaid) {
    return <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">ACTIVE</span>
  }

  return <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">INACTIVE</span>
}

function PaymentRequiredModal({ store, loading, error, onClose, onPay }) {
  if (!store) {
    return null
  }

  const activationAmount = formatMoney(1, store.currency || DEFAULT_CURRENCY)
  const storeLabel = store.name || store.slug

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
        <h3 className="text-xl font-semibold text-gray-900">Payment Required</h3>
        <p className="mt-2 text-sm text-gray-600">
          Activate <span className="font-semibold">{storeLabel}</span> by completing a simulated {activationAmount} payment.
        </p>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onPay}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={loading}
          >
            {loading ? 'Processing...' : `Pay ${activationAmount} & Activate`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function StoreList({ stores, paymentStore, activating, paymentError, onSelectStore, onClosePayment, onActivateStore }) {
  return (
    <>
      <article className="mt-3 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-6">
        {stores.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-gray-200 text-gray-400">
              <Store size={40} />
            </div>
            <p className="mt-5 text-xl font-semibold text-gray-900">No stores yet</p>
            <p className="mt-1 text-sm text-gray-500">Click "Add a new store" to get started</p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => {
              const storeLabel = store.name || store.slug

              return (
              <li key={store.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectStore(store)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelectStore(store)
                    }
                  }}
                  className="flex w-full items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 text-left transition hover:border-gray-300 hover:shadow-sm"
                >
                  <StoreLogo logo={store.logo} name={store.name} slug={store.slug} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-2xl font-semibold tracking-tight text-gray-900">{storeLabel}</p>
                    <div className="mt-2">
                      <StatusBadge isPaid={store.isPaid} />
                    </div>
                  </div>

                  <Link
                    to={`/store/${store.slug}`}
                    aria-label={`Visit ${storeLabel}`}
                    onClick={(event) => event.stopPropagation()}
                    className="rounded-lg p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                  >
                    <ExternalLink size={20} />
                  </Link>
                </div>
              </li>
              )
            })}
          </ul>
        )}
      </article>

      <PaymentRequiredModal
        store={paymentStore}
        loading={activating}
        error={paymentError}
        onClose={onClosePayment}
        onPay={onActivateStore}
      />
    </>
  )
}
