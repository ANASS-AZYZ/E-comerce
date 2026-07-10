import { CalendarDays, ChevronDown, Monitor, Smartphone, Tablet } from 'lucide-react'
import { DEFAULT_CURRENCY, formatMoney } from '../services/currency'

function StatCard({ label, value }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-2 text-4xl font-semibold text-slate-900">{value}</p>
    </article>
  )
}

function PlaceholderBox({ title }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-xl font-medium text-slate-700">{title}</h3>
      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-2xl font-semibold text-slate-500">Unavailable</div>
    </article>
  )
}

function DeviceMetric({ icon: Icon, label }) {
  return (
    <div>
      <Icon size={30} className="text-slate-500" />
      <p className="mt-1 text-xl text-slate-700">{label}</p>
      <p className="text-4xl font-semibold text-slate-900">0</p>
      <p className="text-sm text-red-500">↓ -</p>
    </div>
  )
}

export default function InsightsModule({ currency = DEFAULT_CURRENCY }) {
  const zeroMoney = formatMoney(0, currency)

  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Store insights</h1>
        <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
          <CalendarDays size={16} />
          Today
          <ChevronDown size={16} />
        </button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr_1fr]">
        <div>
          <div className="grid gap-3 md:grid-cols-3">
            <StatCard label="Max order value" value={zeroMoney} />
            <StatCard label="Average order value" value={zeroMoney} />
            <StatCard label="Min order value" value={zeroMoney} />
          </div>

          <article className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <p className="text-slate-600">Orders</p>
                <p className="text-5xl font-semibold text-slate-900">0</p>
              </div>
              <div>
                <p className="text-slate-600">Sales</p>
                <p className="text-5xl font-semibold text-slate-900">{zeroMoney}</p>
              </div>
            </div>

            <div className="mt-4 h-[420px] rounded-lg border border-slate-200 bg-white p-4">
              <div className="h-full rounded bg-[linear-gradient(to_bottom,#ffffff,#ffffff),repeating-linear-gradient(to_right,#f8fafc,#f8fafc_80px,#f1f5f9_80px,#f1f5f9_81px)]" />
            </div>
          </article>

          <div className="mt-4 space-y-4">
            <PlaceholderBox title="Top products" />
            <PlaceholderBox title="Top pages" />
            <PlaceholderBox title="Top countries" />
          </div>
        </div>

        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-2xl font-semibold text-slate-800">Traffic</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <p className="text-slate-500">Visitors</p>
              <p className="text-5xl font-semibold text-slate-900">0</p>
            </div>
            <div>
              <p className="text-slate-500">Page views</p>
              <p className="text-5xl font-semibold text-slate-900">0</p>
            </div>
          </div>

          <h4 className="mt-4 text-2xl font-medium text-slate-700">Traffic source</h4>
          <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-2xl font-semibold text-slate-500">Unavailable</div>

          <h4 className="mt-4 text-2xl font-medium text-slate-700">Online store visits by device type</h4>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <DeviceMetric icon={Monitor} label="Desktop" />
            <DeviceMetric icon={Smartphone} label="Mobile" />
            <DeviceMetric icon={Tablet} label="Tablet" />
          </div>
        </article>

        <div className="space-y-4">
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-2xl font-semibold text-slate-800">Conversion rate</h3>
            <p className="mt-2 text-5xl font-semibold text-slate-900">0 %</p>

            <h4 className="mt-4 text-xl text-slate-700">Checkout funnel</h4>
            <div className="mt-2 space-y-2">
              {['Normal checkout', 'One page checkout', 'Express Checkout'].map((item) => (
                <div key={item} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-slate-600">
                  <span>{item}</span>
                  <span>0 %</span>
                </div>
              ))}
            </div>
          </article>

          <PlaceholderBox title="Orders by page type" />
        </div>
      </div>
    </section>
  )
}
