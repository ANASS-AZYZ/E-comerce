import { useEffect, useRef, useState } from 'react'
import { LogOut } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from './BrandLogo'

const PRIMARY = '#1D4ED8'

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

function deriveUser() {
  const token = localStorage.getItem('storey_token') || ''
  const payload = parseJwtPayload(token)

  const fullName = (localStorage.getItem('storey_user_name') || payload?.name || payload?.given_name || 'Store-y User').trim()
  const email = (localStorage.getItem('storey_user_email') || payload?.sub || '').trim()

  return { fullName, email }
}

function firstNameFromUser(user) {
  if (!user?.fullName) {
    return 'User'
  }

  return user.fullName.trim().split(/\s+/)[0]
}

function UserDropdown({ user, open, onToggle, onLogout }) {
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) {
      return
    }

    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onToggle(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open, onToggle])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => onToggle(!open)}
        className="flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 text-gray-700 transition hover:bg-gray-50"
        aria-label="Profile"
      >
        <BrandLogo className="h-5 w-auto" />
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">{firstNameFromUser(user)}</span>
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="grid h-10 w-10 place-items-center rounded-full border border-gray-300 bg-gray-50">
              <BrandLogo className="h-4 w-auto" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-2xl font-semibold tracking-tight text-gray-900">{user.fullName || 'Store-y User'}</p>
              <p className="truncate text-sm text-gray-500">{user.email || 'No email available'}</p>
            </div>
          </div>

          <div className="my-2 h-px bg-gray-200" />

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-xl font-medium text-gray-900 transition hover:bg-gray-50"
          >
            <LogOut size={18} className="text-gray-500" />
            Log out
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default function Header({ mode = 'marketing', onLogout: onLogoutProp }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(() => deriveUser())

  useEffect(() => {
    setUser(deriveUser())
    setMenuOpen(false)
  }, [location.pathname])

  const onLogout = () => {
    localStorage.removeItem('storey_token')
    localStorage.removeItem('storey_user_email')
    localStorage.removeItem('storey_user_name')
    setUser({ fullName: '', email: '' })
    setMenuOpen(false)

    if (onLogoutProp) {
      onLogoutProp()
      return
    }

    navigate('/')
  }

  if (mode === 'dashboard') {
    return (
      <header className="flex h-14 items-center justify-between border-b border-gray-100">
        <Link to="/" className="flex items-center" aria-label="Store-y home">
          <BrandLogo className="h-6 w-auto" />
        </Link>

        <UserDropdown user={user} open={menuOpen} onToggle={setMenuOpen} onLogout={onLogout} />
      </header>
    )
  }

  return (
    <header className="flex h-14 items-center justify-between gap-4 border-b border-gray-100">
      <div className="flex items-center gap-7 sm:gap-10">
        <Link to="/" className="flex items-center" aria-label="Store-y home">
          <BrandLogo className="h-7 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 text-lg font-medium text-slate-700 md:flex">
          <a href="#" className="transition hover:text-slate-900">Features</a>
          <a href="#" className="transition hover:text-slate-900">Pricing</a>
        </nav>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Link
          to="/signup"
          className="rounded-xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 sm:px-6 sm:py-3 sm:text-base"
          style={{ backgroundColor: PRIMARY }}
        >
          Sign Up
        </Link>

        <Link
          to="/login"
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 sm:px-6 sm:py-3 sm:text-base"
        >
          Login
        </Link>

        <button
          type="button"
          className="hidden rounded-xl px-2 py-2 text-sm font-medium text-slate-700 transition hover:text-slate-900 sm:block"
        >
          English
        </button>
      </div>
    </header>
  )
}
