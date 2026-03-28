import { useMemo, useState } from 'react'
import axios from 'axios'
import { Eye, EyeOff } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function buildInitialValues({ email, firstName, lastName }) {
  return {
    email: email || '',
    firstName: firstName || '',
    lastName: lastName || '',
    phone: '600371408',
    country: 'Morocco',
    city: 'TAMESNA',
    address: 'TAMESNA',
    newPassword: '',
  }
}

export default function AccountPage({ email, firstName, lastName, onProfileSaved }) {
  const [form, setForm] = useState(() => buildInitialValues({ email, firstName, lastName }))
  const [initialForm, setInitialForm] = useState(() => buildInitialValues({ email, firstName, lastName }))
  const [loading, setLoading] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const hasChanges = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify(initialForm)
  }, [form, initialForm])

  const onChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSuccessMessage('')
    setErrorMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!hasChanges) {
      return
    }

    const token = localStorage.getItem('storey_token')
    if (!token) {
      setErrorMessage('You are not authenticated. Please log in again.')
      return
    }

    setLoading(true)
    try {
      const payload = {
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        country: form.country.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        newPassword: form.newPassword.trim() || null,
      }

      const response = await axios.put(`${API_BASE_URL}/api/auth/profile`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const updated = response.data
      if (updated?.token) {
        localStorage.setItem('storey_token', updated.token)
      }

      if (updated?.email) {
        localStorage.setItem('storey_user_email', updated.email)
      }

      if (updated?.firstName || updated?.lastName) {
        localStorage.setItem('storey_user_name', `${updated.firstName || ''} ${updated.lastName || ''}`.trim())
      }

      const nextForm = {
        email: updated?.email || payload.email,
        firstName: updated?.firstName || payload.firstName,
        lastName: updated?.lastName || payload.lastName,
        phone: updated?.phone || payload.phone,
        country: updated?.country || payload.country,
        city: updated?.city || payload.city,
        address: updated?.address || payload.address,
        newPassword: '',
      }

      setForm(nextForm)
      setInitialForm(nextForm)
      setSuccessMessage(updated?.message || 'Profile updated successfully.')

      if (onProfileSaved) {
        onProfileSaved(nextForm)
      }
    } catch (error) {
      const apiMessage =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        'Failed to update profile. Please try again.'
      setErrorMessage(apiMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-3xl font-semibold tracking-tight text-gray-900">Details</h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label className="text-sm font-semibold text-gray-700">Email</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="email"
              value={form.email}
              onChange={(event) => onChange('email', event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
            />
            <div className="inline-flex items-center justify-center rounded-full bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-700">
              Verified
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-gray-700">First name</label>
            <input
              type="text"
              value={form.firstName}
              onChange={(event) => onChange('firstName', event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Last name</label>
            <input
              type="text"
              value={form.lastName}
              onChange={(event) => onChange('lastName', event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Your mobile phone number</label>
          <div className="mt-2 flex rounded-xl border border-gray-300 bg-gray-50">
            <div className="flex w-20 items-center justify-center border-r border-gray-300 text-sm text-gray-500">+212</div>
            <input
              type="text"
              value={form.phone}
              onChange={(event) => onChange('phone', event.target.value)}
              className="w-full bg-transparent px-3 py-2.5 text-sm text-gray-700"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Country of residence</label>
          <select
            value={form.country}
            onChange={(event) => onChange('country', event.target.value)}
            className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
          >
            <option>Morocco</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-gray-700">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(event) => onChange('city', event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(event) => onChange('address', event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">New password (optional)</label>
          <div className="relative mt-2">
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={form.newPassword}
              onChange={(event) => onChange('newPassword', event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 pr-11 text-sm text-gray-700"
              placeholder="Leave empty to keep current password"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-gray-500"
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
            >
              {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {successMessage && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{successMessage}</p>}
        {errorMessage && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!hasChanges || loading}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: '#1D4ED8' }}
          >
            {loading ? 'Saving...' : 'Apply changes'}
          </button>
        </div>
      </form>
    </section>
  )
}
