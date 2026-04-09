import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import Sidebar from '../components/dashboard/Sidebar'
import StatsHeader from '../components/dashboard/StatsHeader'
import DashboardLayout from '../components/dashboard/DashboardLayout'
import Overview from '../components/dashboard/Overview'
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
  const { storeId, module, submodule } = useParams()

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
  const [ordersCount, setOrdersCount] = useState(0)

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
        setOrdersCount(ordersResponse.data?.orders || 0)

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

  const renderStoreModule = () => {
    if (module === 'orders' && submodule === 'new') {
      return (
        <OrderDraftProvider>
          <CreateOrder storeId={storeId} currency="SAR" />
        </OrderDraftProvider>
      )
    }

    if (module === 'orders' && submodule === 'abandoned') {
      return <Orders storeId={storeId} mode="abandoned" currency="SAR" />
    }

    if (module === 'orders') {
      return (
        <Orders
          storeId={storeId}
          mode="all"
          currency="SAR"
          onOrdersCountChange={(nextCount) => setOrdersCount(nextCount)}
        />
      )
    }

    if (module === 'products') {
      const section = submodule || 'all'
      return <ProductsModule storeId={storeId} section={section} />
    }

    if (module === 'up-sells') {
      const section = submodule || 'all'
      return <UpsellsModule storeId={storeId} section={section} />
    }

    if (module === 'coupons') {
      const section = submodule || 'all'
      return <CouponsModule storeId={storeId} section={section} />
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
      return <InsightsModule />
    }

    if (module === 'invoices') {
      return <InvoicesModule />
    }

    if (module === 'settings') {
      return <SettingsModule />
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
          storeName={formatStoreName(store?.slug)}
          storeSlug={store?.slug || 'maroc-gadgets'}
          ordersCount={ordersCount || summary.orders || 0}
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
      {module ? (
        renderStoreModule()
      ) : (
        <Overview
          firstName={firstName}
          rangeTabs={rangeTabs}
          range={range}
          onRangeChange={setRange}
          summary={summary}
        />
      )}
    </DashboardLayout>
  )
}
