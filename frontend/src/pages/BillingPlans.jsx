import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Check, Crown, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const STOREY_BLUE = '#1D4ED8'

const plans = [
  {
    key: 'Default',
    monthlyPrice: 0,
    description: '0.25% commission on COD orders and 0.5% on online orders.',
    users: 'Unlimited',
    maxSales: 'Unlimited',
    support: 'Email',
  },
  {
    key: 'Solopreneur',
    monthlyPrice: 29,
    description: 'Perfect for solo founders launching their first products.',
    users: '1 user',
    maxSales: '$50k/month',
    support: 'Email',
  },
  {
    key: 'Starter',
    monthlyPrice: 49,
    description: 'For small teams scaling their first winning funnel.',
    users: '3 users',
    maxSales: '$100k/month',
    support: 'Email',
  },
  {
    key: 'Entrepreneur',
    monthlyPrice: 89,
    description: 'Best for fast-growing stores running multiple campaigns.',
    users: '6 users',
    maxSales: '$300k/month',
    support: 'Email',
  },
  {
    key: 'Premium',
    monthlyPrice: 187,
    description: 'Advanced support and flexibility for high-volume brands.',
    users: '19 users',
    maxSales: 'Unlimited',
    support: 'Fast Email support and Phone assistance',
  },
]

function PaymentSimulationModal({ open, selectedPlan, billingCycle, processing, error, onCancel, onConfirm }) {
  if (!open || !selectedPlan) {
    return null
  }

  const monthlyPrice = selectedPlan.monthlyPrice
  const annualTotal = monthlyPrice * 10
  const amountLabel = billingCycle === 'annual'
    ? `$${annualTotal.toFixed(2)} billed yearly`
    : `$${monthlyPrice.toFixed(2)} billed monthly`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h3 className="text-2xl font-semibold text-slate-900">Complete upgrade</h3>
        <p className="mt-2 text-sm text-slate-600">
          Simulated checkout for <span className="font-semibold text-slate-900">{selectedPlan.key}</span>
        </p>
        <p className="mt-1 text-sm font-semibold" style={{ color: STOREY_BLUE }}>{amountLabel}</p>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            disabled={processing}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            style={{ backgroundColor: STOREY_BLUE }}
            disabled={processing}
          >
            {processing ? 'Processing...' : 'Simulate Payment'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BillingPlans() {
  const navigate = useNavigate()
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [currentPlan, setCurrentPlan] = useState('Default')
  const [loadingPlan, setLoadingPlan] = useState(true)
  const [pageError, setPageError] = useState('')
  const [pageSuccess, setPageSuccess] = useState('')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [processingPayment, setProcessingPayment] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  const token = localStorage.getItem('storey_token')

  const authHeaders = useMemo(() => {
    if (!token) {
      return null
    }

    return {
      Authorization: `Bearer ${token}`,
    }
  }, [token])

  useEffect(() => {
    if (!authHeaders) {
      navigate('/login')
      return
    }

    const fetchCurrentPlan = async () => {
      setLoadingPlan(true)
      setPageError('')

      try {
        const response = await axios.get(`${API_BASE_URL}/api/auth/plan`, { headers: authHeaders })
        const planType = response.data?.planType || 'Default'
        setCurrentPlan(planType)
        localStorage.setItem('storey_plan_type', planType)
      } catch {
        setPageError('Unable to load current plan. Please refresh and try again.')
      } finally {
        setLoadingPlan(false)
      }
    }

    fetchCurrentPlan()
  }, [authHeaders, navigate])

  const priceLabel = (plan) => {
    if (plan.key === 'Default') {
      return 'No monthly fee'
    }

    if (billingCycle === 'monthly') {
      return `$${plan.monthlyPrice}/mo`
    }

    const annualTotal = plan.monthlyPrice * 10
    const monthlyEquivalent = annualTotal / 12
    return `$${monthlyEquivalent.toFixed(2)}/mo`
  }

  const secondaryPriceLabel = (plan) => {
    if (plan.key === 'Default') {
      return 'Commission-based only'
    }

    if (billingCycle === 'monthly') {
      return 'Billed monthly'
    }

    return `Billed yearly $${(plan.monthlyPrice * 10).toFixed(2)}`
  }

  const openCheckout = (plan) => {
    setPageSuccess('')
    setPaymentError('')
    setSelectedPlan(plan)
  }

  const closeCheckout = () => {
    if (!processingPayment) {
      setSelectedPlan(null)
      setPaymentError('')
    }
  }

  const confirmUpgrade = async () => {
    if (!selectedPlan || !authHeaders) {
      return
    }

    setProcessingPayment(true)
    setPaymentError('')

    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/upgrade`,
        { planType: selectedPlan.key },
        { headers: authHeaders },
      )

      const upgradedPlan = response.data?.planType || selectedPlan.key
      setCurrentPlan(upgradedPlan)
      localStorage.setItem('storey_plan_type', upgradedPlan)
      setSelectedPlan(null)
      setPageSuccess(`Plan upgraded successfully to ${upgradedPlan}.`)
    } catch (error) {
      const apiMessage = error?.response?.data?.message || 'Payment simulation failed. Please try again.'
      setPaymentError(apiMessage)
    } finally {
      setProcessingPayment(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="flex items-center" aria-label="Back to dashboard">
            <BrandLogo className="h-6 w-auto" />
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Choose your Store-y Plan</h1>
          <p className="mt-2 text-base text-slate-600">Let's take it to the next level!</p>

          <div className="mx-auto mt-6 inline-flex rounded-2xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                billingCycle === 'monthly' ? 'text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
              style={billingCycle === 'monthly' ? { backgroundColor: STOREY_BLUE } : undefined}
            >
              Monthly billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                billingCycle === 'annual' ? 'text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
              style={billingCycle === 'annual' ? { backgroundColor: STOREY_BLUE } : undefined}
            >
              Annual billing
            </button>
          </div>

          <p className="mt-3 text-sm font-semibold" style={{ color: STOREY_BLUE }}>
            Go yearly and get 2 months FREE!
          </p>
        </section>

        {pageError ? <p className="mt-4 text-center text-sm text-red-600">{pageError}</p> : null}
        {pageSuccess ? <p className="mt-4 text-center text-sm text-emerald-700">{pageSuccess}</p> : null}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            {plans.map((plan) => {
              const isCurrent = currentPlan === plan.key
              const cardClass = isCurrent
                ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 ring-1 ring-[#1D4ED8]/20'
                : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'

              return (
                <article
                  key={plan.key}
                  className={`flex min-h-[280px] flex-col rounded-2xl border p-5 transition-all duration-200 ${cardClass}`}
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{plan.key}</h2>
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1D4ED8] px-2.5 py-1 text-xs font-semibold text-white">
                        <Check size={12} />
                        Current Plan
                      </span>
                    ) : null}
                  </div>

                  <p className="text-4xl font-bold text-slate-900">{priceLabel(plan)}</p>
                  <p className="mt-1 text-sm text-slate-500">{secondaryPriceLabel(plan)}</p>
                  <p className="mt-4 text-sm text-slate-600">{plan.description}</p>

                  <div className="mt-auto pt-6">
                    <button
                      type="button"
                      onClick={() => openCheckout(plan)}
                      disabled={isCurrent || loadingPlan}
                      className="w-full rounded-xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-300"
                      style={{ backgroundColor: isCurrent ? undefined : STOREY_BLUE }}
                    >
                      {isCurrent ? 'Current Plan' : 'Upgrade now'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-8 overflow-x-auto">
            <div className="min-w-[980px] rounded-xl border border-slate-200">
              <div className="grid grid-cols-[220px_1fr] border-b border-slate-200 bg-slate-50">
                <div className="px-4 py-3 text-sm font-semibold text-slate-700">Features</div>
                <div className="grid grid-cols-5">
                  {plans.map((plan) => (
                    <div key={`heading-${plan.key}`} className="px-4 py-3 text-center text-sm font-semibold text-slate-700">
                      {plan.key}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
                <div className="px-4 py-3 text-sm font-semibold text-slate-700">Users</div>
                <div className="grid grid-cols-5">
                  {plans.map((plan) => (
                    <div key={`users-${plan.key}`} className="px-4 py-3 text-center text-sm text-slate-600">{plan.users}</div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-[220px_1fr] border-b border-slate-200">
                <div className="px-4 py-3 text-sm font-semibold text-slate-700">Max Monthly Sales</div>
                <div className="grid grid-cols-5">
                  {plans.map((plan) => (
                    <div key={`sales-${plan.key}`} className="px-4 py-3 text-center text-sm text-slate-600">{plan.maxSales}</div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-[220px_1fr]">
                <div className="px-4 py-3 text-sm font-semibold text-slate-700">Support</div>
                <div className="grid grid-cols-5">
                  {plans.map((plan) => (
                    <div key={`support-${plan.key}`} className="px-4 py-3 text-center text-sm text-slate-600">{plan.support}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <Sparkles size={16} className="mt-0.5 shrink-0 text-slate-500" />
            <p>
              Additional charges may apply if max monthly sales included in your plan are exceeded. In this case,
              default pack fees are applied.
            </p>
          </div>
        </section>
      </main>

      <PaymentSimulationModal
        open={Boolean(selectedPlan)}
        selectedPlan={selectedPlan}
        billingCycle={billingCycle}
        processing={processingPayment}
        error={paymentError}
        onCancel={closeCheckout}
        onConfirm={confirmUpgrade}
      />
    </div>
  )
}
