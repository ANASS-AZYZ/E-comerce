import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'
import { ChevronDown, Globe, Loader2, LockKeyhole, Smartphone, UserRound } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import BrandLogo from '../components/BrandLogo'

const PRIMARY = '#1D4ED8'
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

const countryCodes = [
  { code: '+212', label: 'Morocco', flag: '🇲🇦' },
  { code: '+33', label: 'France', flag: '🇫🇷' },
  { code: '+1', label: 'USA', flag: '🇺🇸' },
]

const inputClassName =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-[#1D4ED8]'

export default function SignUp() {
  const { register, validateRegistration, registerLoading, googleAuth, googleLoading } = useAuth()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    countryCode: '+212',
    mobilePhone: '',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [apiSuccess, setApiSuccess] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setApiError('')
    setApiSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateRegistration(form)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    try {
      await register(form)
      setApiSuccess('Account created successfully. You can now log in.')
    } catch (error) {
      setApiError(error.message || 'Registration failed. Please try again.')
    }
  }

  const googleLogin = useGoogleLogin({
    flow: 'implicit',
    onSuccess: async (tokenResponse) => {
      try {
        await googleAuth(tokenResponse.access_token)
        setApiSuccess('Google authentication successful.')
      } catch (error) {
        setApiError(error.message || 'Google authentication failed.')
      }
    },
    onError: () => {
      setApiError('Google popup was closed or authentication failed.')
    },
  })

  return (
    <div className="min-h-screen bg-[#efedf0] px-4 py-3 sm:px-6 flex items-center justify-center">
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-[#f7f7f8] p-4 shadow-sm sm:p-5">
        <BrandLogo className="h-10 w-auto" />

        <h1 className="mt-4 text-2xl font-semibold text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">Fill out the form below to create your account</p>

        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-900">
              First name
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-3.5 text-slate-400" size={16} />
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={onChange}
                  placeholder="Your given name"
                  className={`${inputClassName} pl-10`}
                />
              </div>
              {errors.firstName && <span className="mt-1 block text-sm text-red-600">{errors.firstName}</span>}
            </label>

            <label className="block text-sm font-medium text-slate-900">
              Last name
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-3.5 text-slate-400" size={16} />
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={onChange}
                  placeholder="Your family name"
                  className={`${inputClassName} pl-10`}
                />
              </div>
              {errors.lastName && <span className="mt-1 block text-sm text-red-600">{errors.lastName}</span>}
            </label>
          </div>

          <label className="block text-sm font-medium text-slate-900">
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="Your e-mail address"
              className={inputClassName}
            />
            {errors.email && <span className="mt-1 block text-sm text-red-600">{errors.email}</span>}
          </label>

          <label className="block text-sm font-medium text-slate-900">
            Password
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-3.5 text-slate-400" size={16} />
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                placeholder="A strong password"
                className={`${inputClassName} pl-10`}
              />
            </div>
            {errors.password && <span className="mt-1 block text-sm text-red-600">{errors.password}</span>}
          </label>

          <div>
            <label className="block text-sm font-medium text-slate-900">Your mobile phone number</label>
            <div className="mt-1 flex rounded-xl border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-[#1D4ED8]">
              <div className="relative w-40 border-r border-slate-200">
                <select
                  name="countryCode"
                  value={form.countryCode}
                  onChange={onChange}
                  className="h-full w-full appearance-none rounded-l-xl bg-transparent px-3 py-2.5 pr-8 text-sm text-slate-700 outline-none"
                >
                  {countryCodes.map((country) => (
                    <option key={country.code} value={country.code}>
                      {`${country.flag} ${country.label} (${country.code})`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-3 text-slate-400" size={16} />
              </div>

              <div className="relative flex-1">
                <Smartphone className="pointer-events-none absolute left-3 top-3 text-slate-400" size={16} />
                <input
                  name="mobilePhone"
                  value={form.mobilePhone}
                  onChange={onChange}
                  placeholder="610-101010"
                  className="w-full rounded-r-xl bg-transparent py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>
            {errors.mobilePhone && <span className="mt-1 block text-sm text-red-600">{errors.mobilePhone}</span>}
          </div>

          {apiError && <p className="text-sm text-red-600">{apiError}</p>}
          {apiSuccess && <p className="text-sm text-emerald-700">{apiSuccess}</p>}

          <button
            type="submit"
            disabled={registerLoading}
            className="flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-80"
            style={{ backgroundColor: PRIMARY }}
          >
            {registerLoading ? <Loader2 className="animate-spin" size={20} /> : 'Continue'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs font-semibold text-slate-400">
          <div className="h-px flex-1 bg-slate-300" />
          <span>OR</span>
          <div className="h-px flex-1 bg-slate-300" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID') {
                setApiError('Set VITE_GOOGLE_CLIENT_ID in frontend/.env to enable Google popup login.')
                return
              }
              googleLogin()
            }}
            disabled={googleLoading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-base font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Globe size={20} />
            {googleLoading ? 'Opening...' : 'Google'}
          </button>
          <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-base font-semibold text-slate-800 transition hover:bg-slate-50">
            <span className="text-2xl leading-none"></span>
            Apple
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold" style={{ color: PRIMARY }}>
            Log in →
          </Link>
        </p>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          By signing up, you agree to Store-y&apos;s Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
