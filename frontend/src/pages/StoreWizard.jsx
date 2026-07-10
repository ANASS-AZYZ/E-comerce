import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Select from 'react-select'
import axios from 'axios'
import ISO6391 from 'iso-639-1'
import currencyCodes from 'currency-codes'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CircleEllipsis,
  Handshake,
  Play,
  Search,
  Sprout,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { API_BASE_URL } from '../config/env'
const PRIMARY = '#1D4ED8'

const sourceOptions = [
  {
    value: 'social_media',
    label: 'Social Media',
    icon: <Sprout size={18} className="text-[#2FA24F]" />,
  },
  {
    value: 'youtube',
    label: 'YouTube',
    icon: <Play size={18} className="text-[#FF0000]" />,
  },
  {
    value: 'lmofid',
    label: 'LMOFID',
    icon: <Building2 size={18} className="text-[#7A4AB0]" />,
  },
  {
    value: 'search',
    label: 'Search',
    icon: <Search size={18} className="text-[#1D82F1]" />,
  },
  {
    value: 'friends',
    label: 'Friends',
    icon: <Handshake size={18} className="text-[#9CA3AF]" />,
  },
  {
    value: 'other',
    label: 'Other',
    icon: <CircleEllipsis size={18} className="text-[#9CA3AF]" />,
  },
]

const languageOptions = ISO6391.getAllCodes()
  .map((code) => ({
    value: code,
    label: `${ISO6391.getName(code)} (${code.toUpperCase()})`,
  }))
  .filter((item) => item.label && !item.label.startsWith(' ()'))

const currencyOptions = currencyCodes
  .codes()
  .map((code) => {
    const detail = currencyCodes.code(code)
    if (!detail) {
      return null
    }
    return {
      value: code,
      label: `${code} - ${detail.currency}`,
    }
  })
  .filter(Boolean)

function slugifyStoreName(value) {
  const slug = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug || ''
}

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

function WizardShell({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-3">
          <BrandLogo className="h-8 w-auto" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-14 sm:py-16">{children}</main>
    </div>
  )
}

function StepOne({ selectedSource, onSelectSource, onNext, onBack }) {
  return (
    <motion.section
      key="step-1"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl"
    >
      <h2 className="text-center text-4xl font-semibold tracking-tight text-slate-900">Let's get to know you better</h2>
      <p className="mt-2 text-center text-base text-slate-500">Help us personalize your experience</p>

      <div className="mt-10">
        <h3 className="text-xl font-semibold text-slate-900">How did you hear about us?</h3>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sourceOptions.map((source) => {
            const active = selectedSource === source.value
            return (
              <button
                key={source.value}
                type="button"
                onClick={() => onSelectSource(source.value)}
                className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-4 text-left transition ${
                  active
                    ? 'border-[2px] border-indigo-600 ring-2 ring-indigo-100'
                    : 'border-gray-200 hover:border-indigo-200'
                }`}
              >
                <span className="grid h-5 w-5 place-items-center rounded-full border border-gray-300">
                  {active ? <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" /> : null}
                </span>
                <span>{source.icon}</span>
                <span className="text-sm font-medium text-slate-800">{source.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-end gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-base font-medium text-slate-400 transition hover:text-slate-600"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!selectedSource}
          className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300"
          style={{ backgroundColor: selectedSource ? PRIMARY : undefined }}
        >
          Next
          <ArrowRight size={16} />
        </button>
      </div>
    </motion.section>
  )
}

function StepTwo({
  name,
  onNameChange,
  slug,
  language,
  onLanguageChange,
  currency,
  onCurrencyChange,
  onBack,
  onSubmit,
  submitting,
  error,
}) {
  const canSubmit = name.trim() && slug.trim() && language && currency

  return (
    <motion.section
      key="step-2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl"
    >
      <h2 className="text-center text-4xl font-semibold tracking-tight text-slate-900">Your store is one step away!</h2>

      <form
        className="mt-8 space-y-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (canSubmit) {
            onSubmit()
          }
        }}
      >
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Store name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none"
            placeholder="Maroc Gaming"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Public store link</span>
          <div className="mt-2 flex items-center overflow-hidden rounded-xl border border-gray-300 bg-white">
            <input
              type="text"
              value={slug}
              className="w-full px-4 py-3 text-sm text-slate-900 outline-none"
              placeholder="store-slug"
              readOnly
            />
            <span className="pr-4 text-sm text-slate-600">/store/{slug || 'store-slug'}</span>
          </div>
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Store language</span>
          <div className="mt-2">
            <Select
              options={languageOptions}
              value={language}
              onChange={onLanguageChange}
              placeholder="Search or select from the list below"
              isSearchable
            />
          </div>
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Store currency</span>
          <div className="mt-2">
            <Select
              options={currencyOptions}
              value={currency}
              onChange={onCurrencyChange}
              placeholder="Search or select from the list below"
              isSearchable
            />
          </div>
        </label>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <div className="pt-2">
          <button
            type="submit"
            disabled={!canSubmit || submitting}
            className="w-full rounded-xl px-6 py-3 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300"
            style={{ backgroundColor: canSubmit ? PRIMARY : undefined }}
          >
            {submitting ? 'Creating store...' : 'Continue'}
          </button>
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-base font-medium text-slate-500 transition hover:text-slate-700"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>
        </div>
      </form>
    </motion.section>
  )
}

export default function StoreWizard() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [marketingSource, setMarketingSource] = useState('')
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [language, setLanguage] = useState(null)
  const [currency, setCurrency] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const updateStoreName = (nextName) => {
    setName(nextName)
    setSlug(slugifyStoreName(nextName))
  }

  const submitStore = async () => {
    const token = localStorage.getItem('storey_token')
    if (!token) {
      setError('Session expired. Please log in again.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/stores`,
        {
          name: name.trim(),
          slug: slug.trim(),
          language: language.value,
          currency: currency.value,
          logo: null,
          primaryColor: '#f97316',
          status: 'ACTIVE',
          marketing_source: marketingSource,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      rememberActiveStore(response.data)
      navigate(`/dashboard/stores/${response.data.id}`)
    } catch (requestError) {
      const apiMessage =
        requestError?.response?.data?.message || requestError?.message || 'Failed to create store. Please try again.'
      setError(apiMessage)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <WizardShell>
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <StepOne
            selectedSource={marketingSource}
            onSelectSource={setMarketingSource}
            onNext={() => setStep(2)}
            onBack={() => navigate('/dashboard')}
          />
        ) : (
          <StepTwo
            name={name}
            onNameChange={updateStoreName}
            slug={slug}
            language={language}
            onLanguageChange={setLanguage}
            currency={currency}
            onCurrencyChange={setCurrency}
            onBack={() => setStep(1)}
            onSubmit={submitStore}
            submitting={submitting}
            error={error}
          />
        )}
      </AnimatePresence>
    </WizardShell>
  )
}
