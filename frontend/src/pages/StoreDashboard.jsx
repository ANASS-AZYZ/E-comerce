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
import Orders from './Orders'
import CreateOrder from './CreateOrder'
import { OrderDraftProvider } from '../context/OrderDraftContext'
import ProductsModule from './ProductsModule'
import UpsellsModule from './UpsellsModule'
import CouponsModule from './CouponsModule'
import CustomersModule from './CustomersModule'
import StoreModule from './StoreModule'
import InsightsModule from './InsightsModule'
import InvoicesModule from './InvoicesModule'
import SettingsModule from './SettingsModule'
import BillingPlans from './BillingPlans'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, formatMoney, normalizeCurrency } from '../services/currency'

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
    return 'Store'
  }

  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('-')
}

function getStoredStoreSnapshot(storeId) {
  const activeStoreId = localStorage.getItem('storey_active_store_id')

  if (!storeId || activeStoreId !== String(storeId)) {
    return {}
  }

  return {
    slug: localStorage.getItem('storey_active_store_slug') || '',
  }
}

function rememberStoreSnapshot(store) {
  if (!store?.id) {
    return
  }

  localStorage.setItem('storey_active_store_id', String(store.id))

  if (store.slug) {
    localStorage.setItem('storey_active_store_slug', store.slug)
  } else {
    localStorage.removeItem('storey_active_store_slug')
  }
}

export default function StoreDashboard() {
  const navigate = useNavigate()
  const { storeId, module, submodule } = useParams()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [store, setStore] = useState(() => ({
    id: Number(storeId),
    slug: '',
    currency: DEFAULT_CURRENCY,
    ...getStoredStoreSnapshot(storeId),
  }))
  const [stores, setStores] = useState([])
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
    planName: localStorage.getItem('storey_plan_type') || 'Default',
  })
  const [range, setRange] = useState('today')
  const [ordersCount, setOrdersCount] = useState(0)

  const firstName = useMemo(() => deriveFirstName(), [])

  useEffect(() => {
    if (storeId) {
      localStorage.setItem('storey_active_store_id', storeId)
    }
  }, [navigate, storeId])

  const onLogout = () => {
    localStorage.removeItem('storey_token')
    localStorage.removeItem('storey_user_email')
    localStorage.removeItem('storey_user_name')
    sessionStorage.removeItem('storey_token')
    sessionStorage.removeItem('storey_user_email')
    sessionStorage.removeItem('storey_user_name')
    navigate('/login')
  }

  useEffect(() => {
    const token = localStorage.getItem('storey_token')
    if (!token || !storeId) {
      return
    }

    const headers = { Authorization: `Bearer ${token}` }

    const fetchData = async () => {
      try {
        const [storeResponse, storesResponse, ordersResponse, subscriptionResponse, planResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/stores/store/${storeId}`, { headers }),
          axios.get(`${API_BASE_URL}/api/stores`, { headers }),
          axios.get(`${API_BASE_URL}/api/orders/store/${storeId}`, { headers }),
          axios.get(`${API_BASE_URL}/api/subscriptions/store/${storeId}/summary`, { headers }),
          axios.get(`${API_BASE_URL}/api/auth/plan`, { headers }),
        ])

        const nextStores = Array.isArray(storesResponse.data) ? storesResponse.data : []
        setStores(nextStores)

        const nextStore = Array.isArray(storeResponse.data)
          ? (storeResponse.data[0] || null)
          : (storeResponse.data || null)

        if (!nextStore) {
          const fallbackStore = nextStores.find((item) => item.id) || null
          if (fallbackStore) {
            rememberStoreSnapshot(fallbackStore)
            navigate(`/dashboard/stores/${fallbackStore.id}`, { replace: true })
            return
          }
          setStore(null)
        } else {
          const hydratedStore = {
            id: Number(storeId),
            slug: '',
            currency: DEFAULT_CURRENCY,
            ...nextStore,
            currency: normalizeCurrency(nextStore.currency),
          }
          rememberStoreSnapshot(hydratedStore)
          setStore(hydratedStore)
        }

        setSummary({
          orders: ordersResponse.data?.orders || 0,
          averageOrderValue: ordersResponse.data?.averageOrderValue || 0,
          visits: ordersResponse.data?.visits || 0,
          sales: ordersResponse.data?.sales || 0,
          chart: Array.isArray(ordersResponse.data?.chart) ? ordersResponse.data.chart : [],
        })
        setOrdersCount(ordersResponse.data?.orders || 0)

        const accountPlan = planResponse.data?.planType || subscriptionResponse.data?.planName || 'Default'
        localStorage.setItem('storey_plan_type', accountPlan)

        setSubscription({
          aiCredit: subscriptionResponse.data?.aiCredit ?? 0,
          balance: subscriptionResponse.data?.balance ?? 1,
          dueAmount: subscriptionResponse.data?.dueAmount ?? 0.94,
          planName: accountPlan,
        })
      } catch {
        // Do not treat a transient request failure as store deletion.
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

  const storeCurrency = normalizeCurrency(store?.currency)
  const displayStoreName = store?.name || formatStoreName(store?.slug)
  const publicStoreSlug = store?.slug || ''
  const hasStore = Boolean(store?.id && publicStoreSlug)

  const onSwitchStore = (nextStore) => {
    if (!nextStore?.id) {
      return
    }

    rememberStoreSnapshot(nextStore)
    setStore((current) => ({
      ...(current || {}),
      ...nextStore,
      currency: normalizeCurrency(nextStore.currency),
    }))

    const modulePath = module ? `/${module}${submodule ? `/${submodule}` : ''}` : ''
    navigate(`/dashboard/stores/${nextStore.id}${modulePath}`)
  }

  const renderStoreModule = () => {
    if (module === 'billing-plans') {
      return (
        <BillingPlans
          embedded
          currency={storeCurrency}
          onPlanChange={(planName) => {
            setSubscription((prev) => ({ ...prev, planName }))
          }}
        />
      )
    }

    if (module === 'orders' && submodule === 'new') {
      return (
        <OrderDraftProvider>
          <CreateOrder storeId={storeId} currency={storeCurrency} />
        </OrderDraftProvider>
      )
    }

    if (module === 'orders' && submodule) {
      return (
        <OrderDraftProvider>
          <CreateOrder storeId={storeId} orderId={submodule} currency={storeCurrency} />
        </OrderDraftProvider>
      )
    }

    if (module === 'orders' && submodule === 'abandoned') {
      return <Orders storeId={storeId} mode="abandoned" currency={storeCurrency} />
    }

    if (module === 'orders') {
      return (
        <Orders
          storeId={storeId}
          mode="all"
          currency={storeCurrency}
          onOrdersCountChange={(nextCount) => setOrdersCount(nextCount)}
        />
      )
    }

    if (module === 'products') {
      const section = submodule || 'all'
      return <ProductsModule storeId={storeId} section={section} currency={storeCurrency} />
    }

    if (module === 'up-sells') {
      const section = submodule || 'all'
      return <UpsellsModule storeId={storeId} section={section} />
    }

    if (module === 'coupons') {
      const section = submodule || 'all'
      return <CouponsModule storeId={storeId} section={section} currency={storeCurrency} />
    }

    if (module === 'customers') {
      const section = submodule || 'all'
      return <CustomersModule storeId={storeId} section={section} />
    }

    if (module === 'store' || module === 'store-settings') {
      const section = submodule || 'theme'
      return <StoreModule section={section} />
    }

    if (module === 'insights') {
      return <InsightsModule currency={storeCurrency} />
    }

    if (module === 'invoices') {
      return <InvoicesModule currency={storeCurrency} />
    }

    if (module === 'settings') {
      return <SettingsModule currency={storeCurrency} />
    }

    const moduleLabel = (module || '').replaceAll('-', ' ')
    return (
      <div className="mx-auto w-full max-w-7xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900">{moduleLabel || 'Module'}</h1>
        <p className="mt-3 text-base text-gray-500">This section is being prepared.</p>
      </div>
    )
  }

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
          storeName={displayStoreName}
          storeSlug={publicStoreSlug}
          hasStore={hasStore}
          stores={stores}
          onSwitchStore={onSwitchStore}
          ordersCount={ordersCount || summary.orders || 0}
          currency={storeCurrency}
        />
      }
      header={
        <StatsHeader
          aiCredit={subscription.aiCredit}
          balance={subscription.balance}
          dueAmount={subscription.dueAmount}
          planName={subscription.planName}
          currency={storeCurrency}
          notificationCount={0}
          upgradePath={`/dashboard/stores/${storeId}/billing-plans`}
          onLogout={onLogout}
        />
      }
    >
      {module ? (
        renderStoreModule()
      ) : (
      <div className="mx-auto w-full max-w-7xl rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl lg:text-4xl">
                Welcome back <span className="text-primary">{firstName.toUpperCase()}</span>,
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
                        ? 'border-primary bg-primary text-white'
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
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-tint text-primary">
                      <ShoppingBag size={16} />
                    </span>
                    Orders
                  </div>
                  <p className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">{summary.orders}</p>
                </article>

                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center gap-2 text-base text-gray-500">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-tint text-primary">
                      <Wallet size={16} />
                    </span>
                    Average Order Value
                  </div>
                  <p className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">{formatMoney(summary.averageOrderValue, storeCurrency)}</p>
                </article>

                <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center gap-2 text-base text-gray-500">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-tint text-primary">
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
                      <p className="text-3xl font-bold text-gray-900 sm:text-4xl">{formatMoney(summary.sales, storeCurrency)}</p>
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
                    <div className="grid h-20 w-20 place-items-center rounded-full bg-primary-tint text-primary">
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
                      <PlayCircle size={20} className="text-primary" />
                      Video tutorials
                    </div>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <BookOpen size={20} className="text-primary" />
                      Blog
                    </div>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <CircleHelp size={20} className="text-primary" />
                      FAQs
                    </div>
                  </article>
                  <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3 text-base font-medium text-gray-800">
                      <MessageSquare size={20} className="text-primary" />
                      Help center
                    </div>
                  </article>
                </div>
              </section>
            </section>
      </div>
      )}
    </DashboardLayout>
  )
}
