import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Check } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { API_BASE_URL } from '../config/env'
import { DEFAULT_CURRENCY, currencySymbol, formatMoney } from '../services/currency'

const plans = [
  {
    key: 'Default',
    monthlyPrice: 0,
    commission: '0.25% on COD orders and 0.5% on online orders',
    users: 'Unlimited',
    maxSales: null,
    maxOrders: 'Unlimited',
    support: 'Email',
  },
  {
    key: 'Solopreneur',
    monthlyPrice: 29,
    users: '1 user',
    maxSales: 50000,
    maxOrders: '3,500',
    support: 'Email',
  },
  {
    key: 'Starter',
    monthlyPrice: 49,
    users: '3 users',
    maxSales: 100000,
    maxOrders: '7,000',
    support: 'Email',
  },
  {
    key: 'Entrepreneur',
    monthlyPrice: 89,
    users: '6 users',
    maxSales: 300000,
    maxOrders: '21,000',
    support: 'Email',
  },
  {
    key: 'Premium',
    monthlyPrice: 187,
    users: '19 users',
    maxSales: null,
    maxOrders: 'Unlimited',
    support: 'Fast Email support and Phone assistance',
  },
]

const featureRows = [
  { label: 'Users', value: 'users' },
  { label: 'Max Monthly Sales', value: 'maxSales' },
  { label: 'Max Monthly Orders', value: 'maxOrders' },
  { label: 'Support', value: 'support' },
]

function formatPlanSales(plan, currency) {
  if (plan.maxSales === null) {
    return 'Unlimited'
  }

  return `Up to ${formatMoney(plan.maxSales, currency)}/mo`
}

function formatPlanOrders(plan) {
  if (plan.maxOrders === 'Unlimited') {
    return 'Unlimited'
  }

  return `Up to ${plan.maxOrders}/mo`
}

function PlanConfirmationModal({ plan, processing, currency, onCancel, onConfirm }) {
  if (!plan) {
    return null
  }

  const monthlyPrice = `${formatMoney(plan.monthlyPrice, currency)}/mo`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-2xl">
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-normal text-slate-950">Your new plan:</h2>

          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-2xl font-bold tracking-normal text-slate-950">{plan.key}</h3>

            <div className="mt-7 grid gap-5">
              <div className="flex items-center justify-between gap-6">
                <span className="text-lg text-slate-700">Monthly price</span>
                <span className="text-3xl font-bold tracking-normal text-slate-950">{monthlyPrice}</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-lg text-slate-700">Monthly sales</span>
                <span className="text-lg font-bold text-slate-950">{formatPlanSales(plan, currency)}</span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="text-lg text-slate-700">Monthly orders</span>
                <span className="text-lg font-bold text-slate-950">{formatPlanOrders(plan)}</span>
              </div>
            </div>
          </div>

          <h3 className="mt-8 text-2xl font-bold tracking-normal text-slate-950">What happens next?</h3>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700">
            <li>The plan will automatically renew every 30 days.</li>
            <li>Any remaining due amount will be deducted before the start of your plan.</li>
          </ul>

          {plan.monthlyPrice > 0 ? (
            <div className="mt-6 flex gap-3 rounded-lg border border-slate-200 bg-white p-4 text-primary shadow-sm">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">!</span>
              <p className="text-base leading-relaxed">
                Please note that by confirming your choice, an amount of <span className="font-bold">{monthlyPrice}</span> will be deducted immediately from your balance.
              </p>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-5 border-t border-slate-200 p-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            className="h-14 rounded-lg border border-slate-200 bg-white text-lg font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={processing}
            className="h-14 rounded-lg bg-primary text-lg font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
          >
            {processing ? 'Selecting...' : 'Select plan'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BillingPlans({ embedded = false, currency = DEFAULT_CURRENCY, onPlanChange }) {
  const navigate = useNavigate()
  const [currentPlan, setCurrentPlan] = useState('Default')
  const [loadingPlan, setLoadingPlan] = useState(true)
  const [processingPlan, setProcessingPlan] = useState('')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [pageError, setPageError] = useState('')
  const [pageSuccess, setPageSuccess] = useState('')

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
        setCurrentPlan(localStorage.getItem('storey_plan_type') || 'Default')
      } finally {
        setLoadingPlan(false)
      }
    }

    fetchCurrentPlan()
  }, [authHeaders, navigate])

  const upgradePlan = async (plan) => {
    if (!authHeaders || !plan || plan.key === currentPlan) {
      return
    }

    setProcessingPlan(plan.key)
    setPageError('')
    setPageSuccess('')

    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/upgrade`,
        { planType: plan.key },
        { headers: authHeaders },
      )

      const upgradedPlan = response.data?.planType || plan.key
      setCurrentPlan(upgradedPlan)
      localStorage.setItem('storey_plan_type', upgradedPlan)
      if (onPlanChange) {
        onPlanChange(upgradedPlan)
      }
      setSelectedPlan(null)
      setPageSuccess(`Plan upgraded successfully to ${upgradedPlan}.`)
    } catch (error) {
      const apiMessage = error?.response?.data?.message || 'Upgrade failed. Please try again.'
      setPageError(apiMessage)
    } finally {
      setProcessingPlan('')
    }
  }

  const plansContent = (
    <section className="mx-auto w-full max-w-[1600px] rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          {pageError ? <p className="mb-4 text-center text-sm text-red-600">{pageError}</p> : null}
          {pageSuccess ? <p className="mb-4 text-center text-sm text-emerald-700">{pageSuccess}</p> : null}

          <div className="w-full overflow-hidden">
            <div className="w-full">
              <div className="grid grid-cols-[150px_repeat(5,minmax(0,1fr))] gap-x-3 border-b border-slate-200 pb-4">
                <div />
                {plans.map((plan) => {
                  const isCurrent = currentPlan === plan.key

                  return (
                    <div key={plan.key} className="min-w-0">
                      <div
                        className={`flex h-[220px] flex-col items-center justify-between rounded-lg border p-4 text-center transition ${
                          isCurrent
                            ? 'border-primary bg-primary text-white shadow-lg'
                            : 'border-slate-200 bg-white text-slate-950 shadow-sm'
                        }`}
                      >
                        {isCurrent ? (
                          <div className="flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-2 text-sm font-medium text-primary">
                            <Check size={14} />
                            Current Plan
                          </div>
                        ) : (
                          <h2 className="text-lg font-semibold leading-tight">{plan.key}</h2>
                        )}

                        {isCurrent && <h2 className="text-lg font-semibold leading-tight">{plan.key}</h2>}

                        {plan.key === 'Default' ? (
                          <p className={`max-w-[150px] text-base font-medium leading-relaxed ${isCurrent ? 'text-white' : 'text-slate-700'}`}>
                            {plan.commission}
                          </p>
                        ) : (
                          <div className={`flex w-full items-baseline justify-center gap-1 whitespace-nowrap ${isCurrent ? 'text-white' : 'text-slate-950'}`}>
                            <span className="text-xs">{currencySymbol(currency)}</span>
                            <span className="text-4xl font-bold tracking-normal xl:text-5xl">
                              {plan.monthlyPrice.toFixed(2)}
                            </span>
                            <span className="text-lg">/mo</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {featureRows.map((row) => (
                <div key={row.label} className="grid grid-cols-[150px_repeat(5,minmax(0,1fr))] border-b border-slate-200">
                  <div className="flex min-h-[52px] items-center bg-slate-50 px-3 text-sm font-semibold leading-tight text-slate-950">
                    {row.label}
                  </div>
                  {plans.map((plan) => (
                    <div key={`${row.label}-${plan.key}`} className="flex min-h-[52px] min-w-0 items-center justify-center px-3 text-center text-sm leading-snug text-slate-950">
                      {row.value === 'maxSales' ? formatPlanSales(plan, currency) : plan[row.value]}
                    </div>
                  ))}
                </div>
              ))}

              <div className="grid grid-cols-[150px_repeat(5,minmax(0,1fr))] gap-x-3 pt-4">
                <div />
                {plans.map((plan) => {
                  const isCurrent = currentPlan === plan.key
                  const isProcessing = processingPlan === plan.key

                  return (
                    <div key={`action-${plan.key}`} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPageError('')
                          setPageSuccess('')
                          setSelectedPlan(plan)
                        }}
                        disabled={isCurrent || loadingPlan || Boolean(processingPlan)}
                        className={`h-11 w-full rounded-lg px-3 text-sm font-semibold transition ${
                          isCurrent
                            ? 'cursor-default bg-primary text-white'
                            : 'bg-primary text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70'
                        }`}
                      >
                        {isCurrent ? 'Current Plan' : isProcessing ? 'Upgrading...' : 'Upgrade now'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
    </section>
  )

  const modal = (
      <PlanConfirmationModal
        plan={selectedPlan}
        processing={Boolean(processingPlan)}
        currency={currency}
        onCancel={() => {
          if (!processingPlan) {
            setSelectedPlan(null)
          }
        }}
        onConfirm={() => upgradePlan(selectedPlan)}
      />
  )

  if (embedded) {
    return (
      <>
        {plansContent}
        {modal}
      </>
    )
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
            className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {plansContent}
      </main>

      {modal}
    </div>
  )
}
