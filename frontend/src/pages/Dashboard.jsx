import { useEffect, useState } from 'react'
import axios from 'axios'
import { Eye, EyeOff, Plus } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Sidebar from '../components/dashboard/Sidebar'
import StatsCard from '../components/dashboard/StatsCard'
import AccountPage from './AccountPage'
import StoreList from '../components/dashboard/StoreList'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, formatMoney } from '../services/currency'

const PRIMARY = '#1D4ED8'

function rememberActiveStore(store) {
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

  const token = localStorage.getItem('storey_token')
  const payload = parseJwtPayload(token || '')
  const tokenName = payload?.name || payload?.given_name
  if (typeof tokenName === 'string' && tokenName.trim()) {
    return tokenName.trim().split(/\s+/)[0]
  }

  const email = localStorage.getItem('storey_user_email') || payload?.sub || ''
  if (typeof email === 'string' && email.includes('@')) {
    return email.split('@')[0].replace(/[._-]+/g, ' ')
  }

  return 'Vendor'
}

function deriveLastName() {
  const storedName = localStorage.getItem('storey_user_name')
  if (storedName && storedName.trim().split(/\s+/).length > 1) {
    const parts = storedName.trim().split(/\s+/)
    return parts[parts.length - 1]
  }
  return 'AZYZ'
}

function deriveEmail() {
  const email = localStorage.getItem('storey_user_email')
  if (email) {
    return email
  }

  const token = localStorage.getItem('storey_token')
  const payload = parseJwtPayload(token || '')
  return payload?.sub || ''
}

function sectionTitle(pathname) {
  if (pathname === '/dashboard/account') {
    return 'Account'
  }
  if (pathname === '/dashboard/security') {
    return 'Security'
  }
  if (pathname === '/dashboard/payments') {
    return 'Payments'
  }
  if (pathname === '/dashboard/support') {
    return 'Support'
  }
  return 'Home'
}

function SecuritySection() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const passwordToggleIcon = (visible) => {
    return visible ? <EyeOff size={16} /> : <Eye size={16} />
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <h2 className="text-3xl font-semibold tracking-tight text-gray-900">Two-step authentication</h2>
        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">OFF</span>
      </div>
      <p className="mt-2 text-sm text-gray-600">Follow the instructions below to enable two-step authentication for your account.</p>

      <h3 className="mt-5 text-2xl font-semibold tracking-tight text-gray-900">How it works</h3>
      <p className="mt-2 text-sm text-gray-600">When you log into Store-y, you'll need to:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-600">
        <li>Enter your e-mail and password.</li>
        <li>Confirm it's you by entering a one-time verification code from your other device.</li>
      </ul>
      <button className="mt-4 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700">Enable two-step</button>

      <h3 className="mt-7 text-3xl font-semibold tracking-tight text-gray-900">Password</h3>
      <p className="mt-2 text-sm text-gray-600">Change your password often to keep your Store-y account secure.</p>

      <div className="mt-3 space-y-3">
        <div>
          <label className="text-sm font-semibold text-gray-700">Current password</label>
          <div className="relative mt-2">
            <input
              type={showCurrentPassword ? 'text' : 'password'}
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-gray-500"
              aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
            >
              {passwordToggleIcon(showCurrentPassword)}
            </button>
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">New password</label>
          <div className="relative mt-2">
            <input
              type={showNewPassword ? 'text' : 'password'}
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-gray-500"
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
            >
              {passwordToggleIcon(showNewPassword)}
            </button>
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">Password confirmation</label>
          <div className="relative mt-2">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-gray-500"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {passwordToggleIcon(showConfirmPassword)}
            </button>
          </div>
        </div>
      </div>
      <button className="mt-4 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700">Update</button>

      <h3 className="mt-7 text-3xl font-semibold tracking-tight text-gray-900">Devices</h3>
      <p className="mt-2 text-sm text-gray-600">If you don't recognize a device, log out to keep your account secure.</p>
    </section>
  )
}

function PaymentsSection() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-3xl font-semibold tracking-tight text-gray-900">Add Payment Method</h2>
      <p className="mt-2 text-sm text-gray-600">Add a credit or debit card to make purchases and manage your subscriptions.</p>

      <div className="mt-4">
        <label className="text-sm font-semibold text-gray-700">Card Information</label>
        <div className="mt-2 flex items-center rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5">
          <input type="text" placeholder="Card number" className="w-full bg-transparent text-sm outline-none" />
          <span className="rounded-md bg-emerald-950 px-2 py-1 text-xs font-semibold text-emerald-400">Autofill link</span>
        </div>
      </div>

      <button className="mt-4 w-full rounded-xl bg-gradient-to-b from-gray-700 to-gray-900 px-4 py-3 text-base font-semibold text-white">Save Card</button>

      <h3 className="mt-7 text-3xl font-semibold tracking-tight text-gray-900">Saved Payment Methods</h3>
      <p className="mt-2 text-sm text-gray-600">Manage your saved cards. You can set a default card or remove cards you no longer use.</p>
      <div className="mt-3 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-center text-sm text-gray-500">No payment methods added yet</div>
    </section>
  )
}

function SupportSection() {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <p className="text-sm font-semibold text-gray-600">See all tickets</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">Help & Support</h2>
      <p className="mt-2 text-sm text-gray-600">You're experiencing an issue or can't find what you're looking for? Please contact us for assistance.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-gray-700">Platform</label>
          <select className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700" defaultValue="Shop">
            <option>Shop</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">Store Name</label>
          <select className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700" defaultValue="">
            <option value="">Select a store</option>
          </select>
        </div>
      </div>

      <div className="mt-3">
        <label className="text-sm font-semibold text-gray-700">Request Type</label>
        <select className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700" defaultValue="">
          <option value="">Choose your request type</option>
        </select>
      </div>

      <div className="mt-3">
        <label className="text-sm font-semibold text-gray-700">Subject</label>
        <input type="text" placeholder="Brief summary of the issue" className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm" />
      </div>

      <div className="mt-3">
        <label className="text-sm font-semibold text-gray-700">Content</label>
        <textarea rows={4} placeholder="Describe your issue with as much detail as possible." className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm" />
      </div>

      <div className="mt-4 flex justify-end">
        <button className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover">Send request</button>
      </div>
    </section>
  )
}

function HomeSection({
  firstName,
  activeSection,
  stores,
  onOpenWizard,
  onSelectStore,
  paymentStore,
  activating,
  paymentError,
  onClosePayment,
  onActivateStore,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-4xl font-semibold tracking-tight text-gray-900">Welcome {firstName}</h2>
          <p className="mt-1 text-sm text-gray-500">Unlock badges as you continue to grow your sales.</p>
        </div>

        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
          {activeSection}
        </span>
      </div>

      <div className="mt-5">
        <h3 className="text-base font-semibold text-gray-900">Insights</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <StatsCard label="Total sales" value={formatMoney(0, DEFAULT_CURRENCY)} />
          <StatsCard label="Total orders" value="0" />
          <StatsCard label="AOV" value={formatMoney(0, DEFAULT_CURRENCY)} />
        </div>
      </div>

      <div className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900">Stores</h3>
          <button
            type="button"
            onClick={onOpenWizard}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: PRIMARY }}
          >
            Add a new store
            <Plus size={16} />
          </button>
        </div>

        <StoreList
          stores={stores}
          paymentStore={paymentStore}
          activating={activating}
          paymentError={paymentError}
          onSelectStore={onSelectStore}
          onClosePayment={onClosePayment}
          onActivateStore={onActivateStore}
        />
      </div>
    </section>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [stores, setStores] = useState([])
  const [paymentStore, setPaymentStore] = useState(null)
  const [activating, setActivating] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [profile, setProfile] = useState({
    email: deriveEmail(),
    firstName: deriveFirstName(),
    lastName: deriveLastName(),
  })

  const activeSection = sectionTitle(location.pathname)

  const onLogout = () => {
    localStorage.removeItem('storey_token')
    localStorage.removeItem('storey_user_email')
    localStorage.removeItem('storey_user_name')
    localStorage.removeItem('storey_active_store_id')
    localStorage.removeItem('storey_active_store_slug')
    localStorage.removeItem('storey_active_store_name')
    localStorage.removeItem('storey_active_store_logo')
    navigate('/')
  }

  const fetchStores = async () => {
    const token = localStorage.getItem('storey_token')
    if (!token) {
      setStores([])
      return
    }

    try {
      const params = new URLSearchParams(location.search)
      const storeId = params.get('storeId')
      const endpoint = storeId ? `${API_BASE_URL}/api/stores/store/${storeId}` : `${API_BASE_URL}/api/stores`

      const response = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setStores(Array.isArray(response.data) ? response.data : [])
    } catch {
      // Keep the current list visible if a transient request fails.
    }
  }

  useEffect(() => {
    fetchStores()
  }, [location.pathname])

  const onSelectStore = (store) => {
    if (store.isPaid) {
      rememberActiveStore(store)
      navigate(`/dashboard/stores/${store.id}`)
      return
    }

    setPaymentError('')
    setPaymentStore(store)
  }

  const onActivateStore = async () => {
    if (!paymentStore) {
      return
    }

    const token = localStorage.getItem('storey_token')
    if (!token) {
      setPaymentError('You must be logged in to activate your store.')
      return
    }

    setActivating(true)
    setPaymentError('')

    try {
      await axios.put(
        `${API_BASE_URL}/api/stores/${paymentStore.id}/activate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )

      setPaymentStore(null)
      await fetchStores()
    } catch {
      setPaymentError('Payment simulation failed. Please try again.')
    } finally {
      setActivating(false)
    }
  }

  const renderContent = () => {
    if (location.pathname === '/dashboard/account') {
      return (
        <AccountPage
          email={profile.email}
          firstName={profile.firstName}
          lastName={profile.lastName}
          onProfileSaved={(updatedProfile) => {
            setProfile((prev) => ({ ...prev, ...updatedProfile }))
          }}
        />
      )
    }
    if (location.pathname === '/dashboard/security') {
      return <SecuritySection />
    }
    if (location.pathname === '/dashboard/payments') {
      return <PaymentsSection />
    }
    if (location.pathname === '/dashboard/support') {
      return <SupportSection />
    }

    return (
      <HomeSection
        firstName={profile.firstName}
        activeSection={activeSection}
        stores={stores}
        onOpenWizard={() => navigate('/dashboard/stores/new')}
        onSelectStore={onSelectStore}
        paymentStore={paymentStore}
        activating={activating}
        paymentError={paymentError}
        onClosePayment={() => {
          if (!activating) {
            setPaymentStore(null)
            setPaymentError('')
          }
        }}
        onActivateStore={onActivateStore}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 bg-white/95 px-6 backdrop-blur lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Header mode="dashboard" onLogout={onLogout} />
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[270px_1fr] lg:px-8">
        <div>
          <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} onLogout={onLogout} />
        </div>

        <div>
          {renderContent()}
        </div>
      </main>
    </div>
  )
}
