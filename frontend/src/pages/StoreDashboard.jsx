import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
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
import { useNavigate, useParams } from 'react-router-dom'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Sidebar from '../components/dashboard/Sidebar'
import StatsHeader from '../components/dashboard/StatsHeader'
import DashboardLayout from '../components/dashboard/DashboardLayout'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function parseJwtPayload(token) {
  try {
    const payloadBase64 = token.split('.')[1]
    if (!payloadBase64) {
      return null
    }

    const normalized = payloadBase64.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(normalized)
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

function deriveFirstName() {
  const storedName = localStorage.getItem('storey_user_name')
  if (storedName) {
    return storedName.trim().split(/\s+/)[0]
  }

  const token = localStorage.getItem('storey_token') || ''
  const payload = parseJwtPayload(token)
  const tokenName = payload?.name || payload?.given_name

  if (typeof tokenName === 'string' && tokenName.trim()) {
    return tokenName.trim().split(/\s+/)[0]
  }

  return 'Vendor'
}

function formatStoreName(slug) {
  if (!slug) {
    return 'Maroc-Gadgets'
  }

  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('-')
}

export default function StoreDashboard() {
  const navigate = useNavigate()
  const { storeId } = useParams()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [store, setStore] = useState({ id: Number(storeId), slug: 'maroc-gadgets' })
  const [summary, setSummary] = useState({
    orders: 0,
    averageOrderValue: 0,
    visits: 0,
    sales: 0,
    chart: [],
  })
  const [subscription, setSubscription] = useState({
    aiCredit: 0,
    balance: 1,
    dueAmount: 0.94,
    planName: 'Default',
  })
  const [range, setRange] = useState('today')

  const firstName = useMemo(() => deriveFirstName(), [])

  const onLogout = () => {
    localStorage.removeItem('storey_token')
    localStorage.removeItem('storey_user_email')
    localStorage.removeItem('storey_user_name')
    navigate('/')
  }

  useEffect(() => {
    const token = localStorage.getItem('storey_token')
    if (!token || !storeId) {
      return
    }

    const headers = { Authorization: `Bearer ${token}` }

    const fetchData = async () => {
      try {
        const [storeResponse, ordersResponse, subscriptionResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/stores/store/${storeId}`, { headers }),
          axios.get(`${API_BASE_URL}/api/orders/store/${storeId}`, { headers }),
          axios.get(`${API_BASE_URL}/api/subscriptions/store/${storeId}/summary`, { headers }),
        ])

        setStore(
          Array.isArray(storeResponse.data)
            ? (storeResponse.data[0] || { id: Number(storeId), slug: 'maroc-gadgets' })
            : { id: Number(storeId), slug: 'maroc-gadgets' },
        )

        setSummary({
          orders: ordersResponse.data?.orders || 0,
          averageOrderValue: ordersResponse.data?.averageOrderValue || 0,
          visits: ordersResponse.data?.visits || 0,
          sales: ordersResponse.data?.sales || 0,
          chart: Array.isArray(ordersResponse.data?.chart) ? ordersResponse.data.chart : [],
        })

        setSubscription({
          aiCredit: subscriptionResponse.data?.aiCredit ?? 0,
          balance: subscriptionResponse.data?.balance ?? 1,
          dueAmount: subscriptionResponse.data?.dueAmount ?? 0.94,
          planName: subscriptionResponse.data?.planName || 'Default',
        })
      } catch {
        setStore({ id: Number(storeId), slug: 'maroc-gadgets' })
      }
    }

    fetchData()
  }, [storeId])

  const rangeTabs = [
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This week' },
    { key: 'month', label: 'This month' },
    { key: 'year', label: 'This year' },
  ]

  return (
    <DashboardLayout
      sidebarCollapsed={sidebarCollapsed}
      sidebar={
        <Sidebar
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          onLogout={onLogout}
          onCollapseChange={setSidebarCollapsed}
          variant="store"
          storeId={storeId}
          storeName={formatStoreName(store?.slug)}
          storeSlug={store?.slug || 'maroc-gadgets'}
          ordersCount={summary.orders || 0}
        />
      }
      header={
        <StatsHeader
          aiCredit={subscription.aiCredit}
          balance={subscription.balance}
          dueAmount={subscription.dueAmount}
          planName={subscription.planName}
          notificationCount={0}
        />
      }
    >
      <div className="mx-auto w-full max-w-7xl rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl lg:text-4xl">
                Welcome back <span className="text-[#1D4ED8]">{firstName.toUpperCase()}</span>,
              </h1>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {rangeTabs.map((tab) => {
                const active = range === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRange(tab.key)}
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      active
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <section className="mt-10">
              <h2 className="text-xl font-semibold text-gray-900 md:text-2xl">Overview</h2>

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center gap-2 text-base text-gray-500">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8]">
                      <ShoppingBag size={16} />
                    </span>
                    Orders
                  </div>
                  <p className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">{summary.orders}</p>
                </article>

                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center gap-2 text-base text-gray-500">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8]">
                      <Wallet size={16} />
                    </span>
                    Average Order Value
                  </div>
                  <p className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">SAR {Number(summary.averageOrderValue || 0).toFixed(2)}</p>
                </article>

                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center gap-2 text-base text-gray-500">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8]">
                      <Eye size={16} />
                    </span>
                    Visits
                  </div>
                  <p className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">{summary.visits}</p>
                </article>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 md:text-xl">Orders and Sales</h3>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base text-gray-500">Orders</p>
                      <p className="text-3xl font-bold text-gray-900 sm:text-4xl">{summary.orders}</p>
                    </div>
                    <div>
                      <p className="text-base text-gray-500">Sales</p>
                      <p className="text-3xl font-bold text-gray-900 sm:text-4xl">SAR {Number(summary.sales || 0).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="mt-5 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={summary.chart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="label" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip />
                        <Line type="monotone" dataKey="orders" stroke="#1D4ED8" strokeWidth={2} dot={{ r: 3, fill: '#1D4ED8' }} />
                        <Line type="monotone" dataKey="sales" stroke="#60A5FA" strokeWidth={2} dot={{ r: 3, fill: '#60A5FA' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </article>

                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-900 md:text-2xl">Top products</h3>
                    <p className="text-sm font-semibold text-gray-500">Orders</p>
                  </div>

                  <div className="flex h-[320px] flex-col items-center justify-center text-center">
                    <div className="grid h-20 w-20 place-items-center rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8]">
                      <Ticket size={34} />
                    </div>
                    <p className="mt-4 text-2xl font-semibold text-gray-900 md:text-3xl">No Top Products Yet</p>
                    <p className="mt-2 max-w-xs text-lg text-gray-500">
                      Your bestsellers will show up here once you start making sales.
                    </p>
                  </div>
                </article>
              </div>

              <section className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900 md:text-2xl">Resources</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <PlayCircle size={20} className="text-[#1D4ED8]" />
                      Video tutorials
                    </div>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <BookOpen size={20} className="text-[#1D4ED8]" />
                      Blog
                    </div>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <CircleHelp size={20} className="text-[#1D4ED8]" />
                      FAQs
                    </div>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <MessageSquare size={20} className="text-[#1D4ED8]" />
                      Help center
                    </div>
                  </article>
                </div>
              </section>
            </section>
      </div>
    </DashboardLayout>
  )
}
