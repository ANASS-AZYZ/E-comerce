import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Bell, Check, ChevronDown, CreditCard, Gem, Globe, LogOut, Settings, Sparkles, UserRound, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../config/env'
import { DEFAULT_CURRENCY, formatMoney } from '../../services/currency'

const languages = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'ar', short: 'AR', label: 'Arabic' },
  { code: 'fr', short: 'FR', label: 'French' },
]

function parseJwtPayload(token) {
  try {
    const payloadBase64 = token.split('.')[1]
    if (!payloadBase64) {
      return null
    }

    const normalized = payloadBase64.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(normalized))
  } catch {
    return null
  }
}

function userFromStorage() {
  const token = localStorage.getItem('storey_token') || sessionStorage.getItem('storey_token') || ''
  const payload = parseJwtPayload(token)
  const storedName = localStorage.getItem('storey_user_name') || sessionStorage.getItem('storey_user_name') || ''
  const storedEmail = localStorage.getItem('storey_user_email') || sessionStorage.getItem('storey_user_email') || ''
  const fullName = (storedName || payload?.name || [payload?.given_name, payload?.family_name].filter(Boolean).join(' ') || '').trim()
  const email = (storedEmail || payload?.sub || '').trim()

  return { fullName, email }
}

function initialsFor(name, email) {
  const source = name || email || 'User'
  return source
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function clearAuthStorage() {
  [
    'storey_token',
    'storey_user_email',
    'storey_user_name',
    'storey_plan_type',
    'storey_active_store_id',
    'storey_active_store_slug',
    'storey_active_store_name',
    'storey_active_store_logo',
  ].forEach((key) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  })
}

export default function StatsHeader({
  aiCredit = 0,
  balance = 0,
  dueAmount = 0,
  planName = 'Default',
  currency = DEFAULT_CURRENCY,
  notificationCount = 0,
  upgradePath = '/dashboard/billing-plans',
  onLogout,
}) {
  const navigate = useNavigate()
  const languageRef = useRef(null)
  const profileRef = useRef(null)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [language, setLanguage] = useState(() => localStorage.getItem('storey_language') || 'en')
  const [user, setUser] = useState(() => userFromStorage())

  useEffect(() => {
    const token = localStorage.getItem('storey_token') || sessionStorage.getItem('storey_token')
    if (!token || (user.fullName && user.email)) {
      return
    }

    let cancelled = false
    axios
      .get(`${API_BASE_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (cancelled) {
          return
        }
        const fullName = [response.data?.firstName, response.data?.lastName].filter(Boolean).join(' ').trim()
        const email = response.data?.email || ''
        localStorage.setItem('storey_user_name', fullName)
        localStorage.setItem('storey_user_email', email)
        setUser({ fullName, email })
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [user.fullName, user.email])

  useEffect(() => {
    const onPointerDown = (event) => {
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setLanguageOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  const activeLanguage = languages.find((item) => item.code === language) || languages[0]

  const selectLanguage = (nextLanguage) => {
    setLanguage(nextLanguage)
    localStorage.setItem('storey_language', nextLanguage)
    setLanguageOpen(false)
  }

  const handleLogout = async () => {
    const token = localStorage.getItem('storey_token') || sessionStorage.getItem('storey_token')
    setProfileOpen(false)

    if (token) {
      try {
        await axios.post(`${API_BASE_URL}/api/auth/logout`, {}, { headers: { Authorization: `Bearer ${token}` } })
      } catch {
        // Stateless JWT logout is handled client-side when no backend endpoint exists.
      }
    }

    clearAuthStorage()
    setUser({ fullName: '', email: '' })

    if (onLogout) {
      onLogout()
      return
    }

    navigate('/login')
  }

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
              <p className="font-semibold text-emerald-600">{formatMoney(balance, currency)}</p>
            </div>
          </div>

          <div className="flex h-full items-center gap-2 px-3 sm:px-4">
            <CreditCard size={13} className="text-red-500" />
            <div className="text-sm leading-tight text-gray-600">
              <p>Due Amount</p>
              <p className="font-semibold text-red-600">{formatMoney(dueAmount, currency)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <p className="hidden items-center gap-1 text-sm font-medium text-gray-700 lg:flex">
            <span>Your plan :</span>
            <Gem size={14} className="text-slate-400" />
            <span className="font-semibold text-gray-900">{planName}</span>
            <Link to={upgradePath} className="font-semibold text-primary hover:text-primary-hover">Upgrade now</Link>
          </p>

          <div className="relative" ref={languageRef}>
            <button
              type="button"
              onClick={() => setLanguageOpen((open) => !open)}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-2 py-2 text-gray-600 transition hover:bg-gray-50"
              aria-label="Language selector"
            >
              <Globe size={15} />
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">{activeLanguage.short}</span>
              <ChevronDown size={13} className="text-gray-400" />
            </button>

            {languageOpen ? (
              <div className="absolute right-0 mt-2 w-40 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
                {languages.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => selectLanguage(item.code)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                  >
                    <span>{item.label}</span>
                    {item.code === activeLanguage.code ? <Check size={14} className="text-primary" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button type="button" className="relative rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50" aria-label="Notifications">
            <Bell size={15} />
            <span className="absolute -right-1 -top-1 min-w-[16px] rounded-full bg-primary px-1 text-center text-[10px] font-semibold text-white">
              {notificationCount}
            </span>
          </button>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="rounded-xl border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50"
              aria-label="Profile"
            >
              <UserRound size={15} />
            </button>

            {profileOpen ? (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-white">
                    {initialsFor(user.fullName, user.email)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-gray-900">{user.fullName || 'Store-y User'}</p>
                    <p className="truncate text-xs text-gray-500">{user.email || 'No email available'}</p>
                  </div>
                </div>

                <div className="my-3 h-px bg-gray-100" />

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/dashboard/account')
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <UserRound size={16} className="text-gray-400" />
                  View Profile
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/dashboard/account')
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <Settings size={16} className="text-gray-400" />
                  Account Settings
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
