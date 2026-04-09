import {
  BookOpen,
  CircleHelp,
  Eye,
  MessageSquare,
  PlayCircle,
  ShoppingBag,
  Ticket,
  Wallet,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function StatCard({ icon: Icon, label, value }) {
  return (
    <article className="flex min-h-[180px] flex-col rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-tint text-primary">
        <Icon size={20} />
      </span>
      <p className="mt-4 text-sm font-medium leading-tight text-gray-500">{label}</p>
      <p className="mt-2 text-4xl font-bold leading-tight text-gray-900">{value}</p>
    </article>
  )
}

function ResourceCard({ icon: Icon, title }) {
  return (
    <article className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3 text-base font-medium text-gray-800">
        <Icon size={20} className="text-primary" />
        {title}
      </div>
    </article>
  )
}

export default function Overview({ firstName, rangeTabs, range, onRangeChange, summary }) {
  return (
    <div className="mx-auto w-full max-w-7xl font-sans antialiased">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight leading-tight text-gray-900 md:text-4xl">
          Welcome back <span className="text-primary">{firstName.toUpperCase()}</span>,
        </h1>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        {rangeTabs.map((tab) => {
          const active = range === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onRangeChange(tab.key)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-100 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold tracking-tight leading-tight text-gray-900">Overview</h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard icon={ShoppingBag} label="Orders" value={summary.orders} />
          <StatCard icon={Wallet} label="Average Order Value" value={`SAR ${Number(summary.averageOrderValue || 0).toFixed(2)}`} />
          <StatCard icon={Eye} label="Visits" value={summary.visits} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
          <article className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-2xl font-semibold tracking-tight leading-tight text-gray-900">Orders and Sales</h3>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium leading-tight text-gray-500">Orders</p>
                <p className="mt-2 text-4xl font-bold leading-tight text-gray-900">{summary.orders}</p>
              </div>
              <div>
                <p className="text-sm font-medium leading-tight text-gray-500">Sales</p>
                <p className="mt-2 text-4xl font-bold leading-tight text-gray-900">SAR {Number(summary.sales || 0).toFixed(2)}</p>
              </div>
            </div>

            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={summary.chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="label" stroke="#9CA3AF" tick={{ fontSize: 12, fontFamily: 'Inter, Public Sans, sans-serif' }} />
                  <YAxis stroke="#9CA3AF" tick={{ fontSize: 12, fontFamily: 'Inter, Public Sans, sans-serif' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" stroke="#1D4ED8" strokeWidth={2} dot={{ r: 3, fill: '#1D4ED8' }} />
                  <Line type="monotone" dataKey="sales" stroke="#60A5FA" strokeWidth={2} dot={{ r: 3, fill: '#60A5FA' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold tracking-tight leading-tight text-gray-900">Top products</h3>
              <p className="text-sm font-semibold text-gray-500">Orders</p>
            </div>

            <div className="flex h-[320px] flex-col items-center justify-center text-center">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-primary-tint text-primary">
                <Ticket size={34} />
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-gray-900">No Top Products Yet</p>
              <p className="mt-2 max-w-xs text-base text-gray-500">
                Your bestsellers will show up here once you start making sales.
              </p>
            </div>
          </article>
        </div>

        <section className="mt-8">
          <h3 className="text-2xl font-semibold tracking-tight leading-tight text-gray-900">Resources</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ResourceCard icon={PlayCircle} title="Video tutorials" />
            <ResourceCard icon={BookOpen} title="Blog" />
            <ResourceCard icon={CircleHelp} title="FAQs" />
            <ResourceCard icon={MessageSquare} title="Help center" />
          </div>
        </section>
      </section>
    </div>
  )
}
