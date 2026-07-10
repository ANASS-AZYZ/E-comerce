import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, LockKeyhole, Mail } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import BrandLogo from '../components/BrandLogo'

const PRIMARY = '#1D4ED8'

const inputClassName =
  'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-[#1D4ED8]'

export default function Login() {
  const navigate = useNavigate()
  const { login, validateLogin, loginLoading } = useAuth()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setApiError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateLogin(form)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    try {
      await login(form)
      navigate('/dashboard')
    } catch (error) {
      setApiError(error.message || 'Login failed. Please verify your credentials.')
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#efedf0] px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-center">
      <div className="mx-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-[#f7f7f8] p-5 shadow-sm sm:p-6">
        <BrandLogo className="h-10 w-auto" />

        <h1 className="mt-4 text-3xl font-semibold text-slate-900">Log in to your account</h1>
        <p className="mt-1 text-base text-slate-600">Use your shared Store-y credentials</p>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-base font-medium text-slate-900">
            Email
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-4 text-slate-400" size={18} />
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                placeholder="Your e-mail address"
                className={`${inputClassName} py-2.5 pl-10 text-sm`}
              />
            </div>
            {errors.email && <span className="mt-1 block text-sm text-red-600">{errors.email}</span>}
          </label>

          <label className="block text-base font-medium text-slate-900">
            Password
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-4 text-slate-400" size={18} />
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                placeholder="A strong password"
                className={`${inputClassName} py-2.5 pl-10 text-sm`}
              />
            </div>
            {errors.password && <span className="mt-1 block text-sm text-red-600">{errors.password}</span>}
          </label>

          <button type="button" className="text-base font-medium text-slate-500 transition hover:text-slate-700">
            Forgot password?
          </button>

          {apiError && <p className="text-sm text-red-600">{apiError}</p>}

          <button
            type="submit"
            disabled={loginLoading}
            className="flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-80"
            style={{ backgroundColor: PRIMARY }}
          >
            {loginLoading ? <Loader2 className="animate-spin" size={20} /> : 'Continue'}
          </button>
        </form>

        <p className="mt-4 text-base text-slate-600">
          New to Store-y?{' '}
          <Link to="/signup" className="font-semibold" style={{ color: PRIMARY }}>
            Get started →
          </Link>
        </p>

        <div className="mt-5 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <button type="button" className="transition hover:text-slate-700">Help</button>
            <button type="button" className="transition hover:text-slate-700">Privacy</button>
            <button type="button" className="transition hover:text-slate-700">Terms</button>
          </div>
          <p>Morocco | English</p>
        </div>
      </div>
    </div>
  )
}
