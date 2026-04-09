import { Bell, CreditCard, Gem, Globe, Sparkles, UserRound, Wallet } from 'lucide-react'

function formatCurrency(value) {
  const numeric = Number(value || 0)
  return `$ ${numeric.toFixed(2)}`
}

export default function StatsHeader({
  aiCredit = 0,
  balance = 0,
  dueAmount = 0,
  planName = 'Default',
  notificationCount = 0,
}) {
  return (
    <header className="sticky top-0 z-50 h-12 border-b border-gray-100 bg-white px-3 font-sans text-sm font-medium antialiased sm:px-4 lg:px-6">
      <div className="flex h-full items-center justify-between">
        <div className="flex h-full items-center">
          <div className="flex h-full items-center gap-2 border-r border-gray-200 px-3 sm:px-4">
            <Sparkles size={13} className="text-amber-500" />
            <div className="text-sm leading-tight text-gray-600">
              <p>AI Credit</p>
              <p className="font-semibold text-amber-600">{aiCredit}</p>
            </div>
          </div>

          <div className="flex h-full items-center gap-2 border-r border-gray-200 px-3 sm:px-4">
            <Wallet size={13} className="text-emerald-500" />
            <div className="text-sm leading-tight text-gray-600">
              <p>Balance</p>
              <p className="font-semibold text-emerald-600">{formatCurrency(balance)}</p>
            </div>
          </div>

          <div className="flex h-full items-center gap-2 px-3 sm:px-4">
            <CreditCard size={13} className="text-red-500" />
            <div className="text-sm leading-tight text-gray-600">
              <p>Due Amount</p>
              <p className="font-semibold text-red-600">{formatCurrency(dueAmount)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <p className="hidden items-center gap-1 text-sm font-medium text-gray-700 lg:flex">
            <span>Your plan :</span>
            <Gem size={14} className="text-slate-400" />
            <span className="font-semibold text-gray-900">{planName}</span>
            <button type="button" className="font-semibold text-primary hover:text-primary-hover">Upgrade now</button>
          </p>

          <button type="button" className="rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50" aria-label="Language settings">
            <Globe size={15} />
          </button>

          <button type="button" className="rounded-xl border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50" aria-label="Active language">
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">EN</span>
          </button>

          <button type="button" className="relative rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50" aria-label="Notifications">
            <Bell size={15} />
            <span className="absolute -right-1 -top-1 min-w-[16px] rounded-full bg-primary px-1 text-center text-[10px] font-semibold text-white">
              {notificationCount}
            </span>
          </button>

          <button type="button" className="rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50" aria-label="Profile">
            <UserRound size={15} />
          </button>
        </div>
      </div>
    </header>
  )
}
