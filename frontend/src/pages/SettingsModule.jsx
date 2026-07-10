import {
  AppWindow,
  Banknote,
  CircleAlert,
  ClipboardList,
  CreditCard,
  Globe,
  Info,
  Package,
  Settings,
  Shield,
  Truck,
  User,
  Wallet,
  Wrench,
  ChevronDown,
  Pencil,
  Plus,
  Save,
  ArrowLeft,
} from 'lucide-react'
import { useState } from 'react'
import { DEFAULT_CURRENCY, currencySymbol } from '../services/currency'

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'

const settingsLabelClass = 'mb-1 block text-xs font-medium text-slate-500'
const settingsInputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary/30 focus:ring-2 focus:ring-primary/15'

function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`${buttonBase} bg-primary text-white hover:bg-primary-hover ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

function SecondaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`${buttonBase} border border-primary/30 bg-primary-tint text-primary hover:border-primary/50 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${checked ? 'bg-primary' : 'bg-slate-300'}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

function MenuButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
        active
          ? 'bg-primary text-white shadow-sm'
          : 'text-slate-500 hover:bg-primary-tint hover:text-primary'
      }`}
    >
      <Icon size={20} className="shrink-0" />
      {label}
    </button>
  )
}

function TopTab({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-2 px-3 py-3 text-sm font-medium tracking-tight transition ${
        active ? 'border-primary text-primary' : 'border-transparent text-slate-600 hover:text-primary'
      }`}
    >
      {children}
    </button>
  )
}

function SaveBar() {
  return (
    <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <div className="flex justify-end">
        <PrimaryButton>
          <Save size={16} /> Save
        </PrimaryButton>
      </div>
    </div>
  )
}

function BillingPane({ currency }) {
  const [tab, setTab] = useState('local')

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Billing settings</h2>

      <div className="flex items-center gap-6 border-y border-slate-200 px-4">
        <TopTab active={tab === 'local'} onClick={() => setTab('local')}>Moroccan local card</TopTab>
        <TopTab active={tab === 'international'} onClick={() => setTab('international')}>International card</TopTab>
        <TopTab active={tab === 'ai'} onClick={() => setTab('ai')}>
          AI <span className="ml-2 rounded-md bg-primary px-1.5 py-0.5 text-xs font-semibold text-white">New</span>
        </TopTab>
      </div>

      <div className="p-4">
        <div className="rounded-xl border border-slate-200 p-5">
          <div className="mx-auto max-w-2xl">
            <div className="flex rounded-xl border border-slate-200">
              <input
                defaultValue="5"
                className="w-full rounded-l-xl px-4 py-2.5 text-lg text-slate-800 outline-none focus:ring-2 focus:ring-primary/20"
              />
              <span className="grid min-w-14 place-items-center rounded-r-xl border-l border-slate-200 font-semibold text-slate-700">{currencySymbol(currency)}</span>
            </div>

            <button
              type="button"
              className="mt-4 w-full rounded-lg bg-gradient-to-r from-blue-700 to-blue-500 px-4 py-3 text-xl font-semibold text-white transition hover:shadow-lg"
            >
              <span className="inline-flex items-center gap-2"><CreditCard size={18} /> Debit or Credit Card</span>
            </button>

            <button
              type="button"
              className="mt-3 w-full rounded-lg bg-gradient-to-r from-cyan-800 to-teal-700 px-4 py-3 text-xl font-semibold text-white transition hover:shadow-lg"
            >
              CASH PLUS
            </button>

            <div className="mt-6 flex justify-end">
              <PrimaryButton>Buy credit</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

function PaymentMethodRow({ title, editable = true, withToggle = false }) {
  const [enabled, setEnabled] = useState(withToggle)

  return (
    <div className="flex items-center rounded-xl border border-slate-200">
      <button type="button" className="grid h-16 w-16 place-items-center border-r border-slate-200 text-slate-600 transition hover:bg-primary-tint hover:text-primary">
        <ChevronDown size={18} />
      </button>

      <div className="flex h-16 grow items-center justify-between px-4">
        <p className="text-3xl font-medium text-slate-900">{title}</p>
        <div className="flex items-center gap-3">
          {withToggle ? <Switch checked={enabled} onChange={setEnabled} /> : null}
          {editable ? (
            <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-primary/40 hover:bg-primary-tint hover:text-primary">
              <Pencil size={16} />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function PaymentPane() {
  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Payment settings</h2>

      <div className="border-t border-slate-200 p-4">
        <section className="rounded-xl border border-slate-200">
          <header className="border-b border-slate-200 px-4 py-4">
            <h3 className="text-3xl font-semibold text-slate-900">Choose how you want to be paid by your customers</h3>
          </header>

          <div className="space-y-4 p-4">
            <PaymentMethodRow title="Cash on delivery (COD)" withToggle />
            <PaymentMethodRow title="YouCan Payment" editable={false} />
            <PaymentMethodRow title="PayPal" />
            <PaymentMethodRow title="Stripe" />
          </div>

          <div className="border-t border-slate-200 p-4">
            <div className="flex justify-end">
              <SecondaryButton>
                <Plus size={16} /> Add custom payment
              </SecondaryButton>
            </div>
          </div>
        </section>

        <section className="mt-4 rounded-xl border border-slate-200">
          <header className="border-b border-slate-200 px-4 py-4">
            <h3 className="text-3xl font-semibold text-slate-900">Checkout information</h3>
          </header>
          <div className="flex justify-end p-4">
            <SecondaryButton>
              <Plus size={16} /> Add custom field
            </SecondaryButton>
          </div>
        </section>
      </div>
    </article>
  )
}

function CheckoutPane() {
  const [tab, setTab] = useState('settings')

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Checkout settings</h2>

      <div className="flex items-center gap-6 border-y border-slate-200 px-4">
        <TopTab active={tab === 'settings'} onClick={() => setTab('settings')}>Checkout settings</TopTab>
        <TopTab active={tab === 'styles'} onClick={() => setTab('styles')}>Checkout Styles</TopTab>
        <TopTab active={tab === 'accounts'} onClick={() => setTab('accounts')}>Customer accounts</TopTab>
      </div>

      <div className="space-y-4 p-4">
        <section className="flex items-center justify-between rounded-xl border border-blue-200 bg-primary-tint px-4 py-4">
          <div>
            <p className="text-2xl font-semibold text-primary">Need to update your checkout information?</p>
            <p className="text-xl text-slate-600">You can manage all the checkout information in the payment section</p>
          </div>
          <PrimaryButton>Payment</PrimaryButton>
        </section>

        <section className="rounded-xl border border-slate-200">
          <header className="border-b border-slate-200 px-4 py-4">
            <h3 className="text-3xl font-semibold text-slate-900">Page font</h3>
          </header>
          <div className="space-y-4 p-4">
            <label className="block">
              <span className="mb-1 block text-lg text-slate-700">Font family</span>
              <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-lg">
                <option>Lato</option>
                <option>Cairo</option>
                <option>Inter</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-lg text-slate-700">Preview</span>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-xl text-slate-700">
                Lorem Ipsum is simply dummy text of the printing and typesetting industry.
              </div>
            </label>
          </div>
        </section>
      </div>
    </article>
  )
}

function ShippingPane() {
  const [creating, setCreating] = useState(false)

  if (creating) {
    return (
      <article className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-4xl font-semibold tracking-tight text-slate-900">Create shipping zone</h2>
          <PrimaryButton onClick={() => setCreating(false)}>
            <ArrowLeft size={16} /> Back to shipping zones
          </PrimaryButton>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <section className="rounded-xl border border-slate-200 p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-lg text-slate-700">Name</span>
                  <input placeholder="Name (The name you'll remember)" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-lg" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-lg text-slate-700">Display name</span>
                  <input placeholder="Display Name (Name to be displayed to customers)" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-lg" />
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200">
              <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-4 text-3xl font-semibold text-slate-900">
                Countries <Info size={16} className="text-slate-400" />
              </header>
              <div className="p-4">
                <div className="flex items-center rounded-xl border border-slate-200 px-2 py-2">
                  <span className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white">Everywhere</span>
                  <button type="button" className="ml-auto grid h-10 w-10 place-items-center rounded-lg text-slate-500 transition hover:bg-primary-tint hover:text-primary">
                    <ChevronDown size={18} />
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200">
              <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-4 text-3xl font-semibold text-slate-900">
                Type <Info size={16} className="text-slate-400" />
              </header>
              <div className="p-4">
                <button type="button" className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-2xl text-slate-700 transition hover:border-primary/30 hover:bg-primary-tint">
                  Price <ChevronDown size={18} />
                </button>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200">
              <header className="border-b border-slate-200 px-4 py-4 text-3xl font-semibold text-slate-900">Rates</header>
              <div className="p-4">
                <SecondaryButton>
                  <Plus size={16} /> Add rate
                </SecondaryButton>
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-xl border border-slate-200">
              <header className="border-b border-slate-200 px-4 py-4 text-3xl font-semibold text-slate-900">Status</header>
              <div className="space-y-3 p-4">
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-3 text-xl text-slate-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary" /> Free shipping ?
                </label>
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-3 text-xl text-slate-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary" /> Activate this shipping
                </label>
              </div>
            </section>
            <PrimaryButton className="w-full">
              <Save size={16} /> Save
            </PrimaryButton>
          </aside>
        </div>
      </article>
    )
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Shipping zones</h2>

      <div className="p-4">
        <section className="grid min-h-[520px] place-items-center rounded-xl border border-slate-200 bg-white text-center">
          <div>
            <div className="mx-auto grid h-56 w-56 place-items-center rounded-full bg-primary-tint text-primary">
              <Truck size={96} strokeWidth={1.5} />
            </div>
            <h3 className="mt-6 text-5xl font-semibold text-slate-900">Manage your shipping zones</h3>
            <p className="mt-2 text-2xl text-slate-500">This is where you'll manage how customers receive their orders</p>
            <PrimaryButton className="mt-6" onClick={() => setCreating(true)}>
              <Plus size={16} /> Add a shipping zone
            </PrimaryButton>
          </div>
        </section>
      </div>
    </article>
  )
}

function IntegrationsPane() {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-4xl font-semibold tracking-tight text-slate-900">Integrations settings</h2>
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-lg text-slate-600">Integrations list will appear here once you connect external services.</p>
      </div>
    </article>
  )
}

function CurrencyPane() {
  const [enabled, setEnabled] = useState(false)
  const [showDecimals, setShowDecimals] = useState(false)

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Multicurrency settings</h2>

      <div className="space-y-3 border-t border-slate-200 p-4">
        <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
          <Switch checked={enabled} onChange={setEnabled} />
          <span className="text-3xl text-slate-800">Multi currency converter</span>
        </label>

        {enabled ? (
          <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <Switch checked={showDecimals} onChange={setShowDecimals} />
            <span className="text-3xl text-slate-800">Show price decimals: Ex: 1234.98</span>
          </label>
        ) : null}

        <div className="flex justify-end pt-2">
          <PrimaryButton>
            <Save size={16} /> Save
          </PrimaryButton>
        </div>
      </div>
    </article>
  )
}

function PrivacyPane() {
  const [enabled, setEnabled] = useState(false)

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Privacy policy settings</h2>

      <div className="space-y-4 border-t border-slate-200 p-4">
        <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
          <Switch checked={enabled} onChange={setEnabled} />
          <span className="text-3xl text-slate-800">Cookie consent</span>
        </label>

        {enabled ? (
          <div className="rounded-xl border border-slate-200 p-4">
            <label className="block">
              <span className="mb-2 block text-2xl text-slate-700">Cookie consent message</span>
              <textarea
                rows={8}
                defaultValue="By browsing this store, you agree to the Terms and Privacy policy."
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-lg"
              />
            </label>
          </div>
        ) : null}

        <div className="flex justify-end">
          <PrimaryButton>
            <Save size={16} /> Save
          </PrimaryButton>
        </div>
      </div>
    </article>
  )
}

function ToolsPane() {
  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Tools</h2>

      <div className="border-t border-slate-200 p-4">
        <section className="rounded-xl border border-slate-200">
          <header className="border-b border-slate-200 px-4 py-4 text-3xl font-semibold text-slate-900">Tools</header>
          <div className="flex items-center justify-between p-4">
            <p className="text-3xl font-medium text-slate-800">Clear cache and cookies</p>
            <SecondaryButton>Clear</SecondaryButton>
          </div>
        </section>
      </div>
    </article>
  )
}

function AppsPane() {
  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <h2 className="px-4 py-4 text-4xl font-semibold tracking-tight text-slate-900">Apps</h2>

      <div className="border-t border-slate-200 p-4">
        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-4xl font-semibold text-slate-900">Installed apps</h3>
          <p className="mt-3 text-lg text-slate-500">No apps installed yet.</p>
        </section>
      </div>
    </article>
  )
}

function AccountPane() {
  const [tab, setTab] = useState('staff')

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center border-b border-slate-200">
        <TopTab active={tab === 'staff'} onClick={() => setTab('staff')}>Staff accounts</TopTab>
        <TopTab active={tab === 'manage'} onClick={() => setTab('manage')}>Manage account</TopTab>
      </div>

      {tab === 'staff' ? (
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button type="button" className="rounded-lg bg-white px-4 py-2 text-xl text-primary">Accounts</button>
              <button type="button" className="rounded-lg px-4 py-2 text-xl text-slate-700">Invitations</button>
            </div>
            <button type="button" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">+ Add staff</button>
          </div>

          <div className="grid min-h-[480px] place-items-center text-center">
            <div>
              <p className="text-4xl font-semibold text-slate-900">No Staff Accounts</p>
              <p className="mt-2 text-xl text-slate-500">Invite your team members to help manage your store.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 text-2xl text-slate-700">You can manage your account information by clicking <a href="#" className="text-primary">here</a>.</div>
      )}
    </article>
  )
}

function GeneralPane() {
  const [tab, setTab] = useState('details')

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center border-b border-slate-200">
        <TopTab active={tab === 'details'} onClick={() => setTab('details')}>Details</TopTab>
        <TopTab active={tab === 'social'} onClick={() => setTab('social')}>Social media</TopTab>
        <TopTab active={tab === 'address'} onClick={() => setTab('address')}>Address</TopTab>
        <TopTab active={tab === 'deletion'} onClick={() => setTab('deletion')}>Deletion & Deactivation</TopTab>
        <TopTab active={tab === 'access'} onClick={() => setTab('access')}>Access control</TopTab>
        <TopTab active={tab === 'notifications'} onClick={() => setTab('notifications')}>Notifications</TopTab>
      </div>

      <div className="p-4">
        <div className="rounded-xl border border-blue-200 bg-primary-tint px-4 py-3 text-primary">
          <p className="inline-flex items-center gap-2"><CircleAlert size={16} />Your customers will use this information to contact you</p>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block"><span className={settingsLabelClass}>Store name</span><input defaultValue="souq-alibtikar" className={settingsInputClass} /></label>
            <label className="block"><span className={settingsLabelClass}>Store title</span><input className={settingsInputClass} /></label>
            <label className="block"><span className={settingsLabelClass}>Store email</span><input defaultValue="anassazyz121257@gmail.com" className={settingsInputClass} /></label>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block"><span className={settingsLabelClass}>Store language</span><select className={settingsInputClass}><option>Arabic - Saudi Arabia</option></select></label>
            <label className="block"><span className={settingsLabelClass}>Country of operation</span><input placeholder="Search or select countries" className={settingsInputClass} /></label>
          </div>

          <label className="mt-4 block"><span className={settingsLabelClass}>Store description</span><textarea rows={4} className={settingsInputClass} /></label>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block"><span className={settingsLabelClass}>Max checkout amount</span><input defaultValue="9999" className={settingsInputClass} /></label>
            <label className="block"><span className={settingsLabelClass}>Max checkout quantity</span><input defaultValue="5" className={settingsInputClass} /></label>
          </div>

          <section className="mt-4 rounded-xl border border-slate-200">
            <header className="border-b border-slate-200 px-4 py-3 text-2xl font-semibold text-slate-900">Logo & favicon</header>
            <div className="grid gap-4 p-4 md:grid-cols-2">
              <div>
                <div className="rounded-lg border border-blue-200 bg-primary-tint px-4 py-3 text-primary">Note: Size should be 450 x 100</div>
                <div className="mt-3 h-56 rounded-xl border border-slate-200 bg-black" />
              </div>
              <div>
                <div className="rounded-lg border border-blue-200 bg-primary-tint px-4 py-3 text-primary">Note: Size must be 32 x 32 or 16 x 16</div>
                <div className="mt-3 h-56 rounded-xl border border-slate-200 bg-black" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </article>
  )
}

function AnalyticsPane() {
  const [tab, setTab] = useState('tracking')

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center border-b border-slate-200">
        <TopTab active={tab === 'analytics'} onClick={() => setTab('analytics')}>Analytics and Pixels</TopTab>
        <TopTab active={tab === 'tracking'} onClick={() => setTab('tracking')}>Tracking Pixels</TopTab>
        <TopTab active={tab === 'custom'} onClick={() => setTab('custom')}>Custom Javascript Analytics and Pixels</TopTab>
      </div>

      <div className="p-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-700">Keep in mind that adding more than one pixel may affect your page speed or make it unresponsive.</div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {['Facebook pixels', 'Snapchat pixels', 'Tiktok Pixels'].map((item, idx) => (
            <button key={item} type="button" className={`rounded-xl border px-4 py-3 text-left text-xl ${idx === 0 ? 'border-primary bg-primary-tint text-primary' : 'border-slate-200 text-slate-700'}`}>{item}</button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 p-4">
          <label className="block"><span className="mb-1 block text-sm text-slate-700">Facebook pixels</span><input placeholder="Enter tracking ID" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
          <button type="button" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xl text-primary">+ Add tracking ID</button>

          <label className="mt-4 block"><span className="mb-1 block text-sm text-slate-700">Deliverability rate (COD only)</span><input defaultValue="100" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
          <label className="mt-4 block"><span className="mb-1 block text-sm text-slate-700">Conversion type (COD only)</span><select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option>Purchase</option></select></label>
        </div>
      </div>
    </article>
  )
}

function OnlineOldThemePane() {
  const [tab, setTab] = useState('google')

  return (
    <article className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center border-b border-slate-200">
        <TopTab active={tab === 'google'} onClick={() => setTab('google')}>Google analytics & Pixels</TopTab>
        <TopTab active={tab === 'css'} onClick={() => setTab('css')}>CSS/JavaScript configs</TopTab>
        <TopTab active={tab === 'thank'} onClick={() => setTab('thank')}>CSS/JavaScript thank you page</TopTab>
        <TopTab active={tab === 'notifications'} onClick={() => setTab('notifications')}>Notifications</TopTab>
      </div>

      <div className="p-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-700">Keep in mind that adding more than one pixel may affect your page speed or make it unresponsive.</div>

        <section className="mt-4 rounded-xl border border-primary/30 bg-primary-tint">
          <header className="flex items-center justify-between rounded-t-xl bg-primary px-4 py-3 text-white">
            <h3 className="text-2xl font-semibold">Google analytics settings</h3>
            <button type="button" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-primary">Save</button>
          </header>
          <div className="space-y-4 p-4">
            <div className="flex items-end gap-2">
              <label className="block grow"><span className="mb-1 block text-sm text-slate-700">Google tracking IDs</span><input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
              <button type="button" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">+ Add</button>
            </div>

            <label className="block"><span className="mb-1 block text-sm text-slate-700">Deliverability rate (COD only)</span><input defaultValue="100" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
            <label className="block"><span className="mb-1 block text-sm text-slate-700">Conversion type (COD only)</span><select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option>Purchase</option></select></label>
            <label className="block"><span className="mb-1 block text-sm text-slate-700">Google analytics</span><textarea rows={4} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
          </div>
        </section>
      </div>
    </article>
  )
}

export default function SettingsModule({ currency = DEFAULT_CURRENCY }) {
  const [section, setSection] = useState('account')

  const menu = [
    { key: 'account', label: 'Account', icon: User },
    { key: 'general', label: 'General', icon: Settings },
    { key: 'analytics', label: 'Analytics and Pixels', icon: Globe },
    { key: 'online', label: 'Online (Old theme)', icon: Globe },
    { key: 'billing', label: 'Billing', icon: Banknote },
    { key: 'payment', label: 'Payment', icon: Wallet },
    { key: 'checkout', label: 'Checkout', icon: ClipboardList },
    { key: 'shipping', label: 'Shipping zones', icon: Truck },
    { key: 'integrations', label: 'Integrations', icon: Package },
    { key: 'currency', label: 'Multi currency', icon: Banknote },
    { key: 'privacy', label: 'Privacy policy', icon: Shield },
    { key: 'tools', label: 'Tools', icon: Wrench },
    { key: 'apps', label: 'Apps', icon: AppWindow },
  ]

  return (
    <section className="font-sans antialiased">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Account settings</h1>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <article className="rounded-xl border border-slate-200 bg-white p-2.5">
          <nav className="space-y-1">
            {menu.map((item) => (
              <MenuButton
                key={item.key}
                active={section === item.key}
                onClick={() => setSection(item.key)}
                icon={item.icon}
                label={item.label}
              />
            ))}
          </nav>
        </article>

        <div>
          {section === 'account' ? <AccountPane /> : null}
          {section === 'general' ? <GeneralPane /> : null}
          {section === 'analytics' ? <AnalyticsPane /> : null}
          {section === 'online' ? <OnlineOldThemePane /> : null}

          {section === 'billing' ? <BillingPane currency={currency} /> : null}
          {section === 'payment' ? <PaymentPane /> : null}
          {section === 'checkout' ? <CheckoutPane /> : null}
          {section === 'shipping' ? <ShippingPane /> : null}
          {section === 'integrations' ? <IntegrationsPane /> : null}
          {section === 'currency' ? <CurrencyPane /> : null}
          {section === 'privacy' ? <PrivacyPane /> : null}
          {section === 'tools' ? <ToolsPane /> : null}
          {section === 'apps' ? <AppsPane /> : null}

          <SaveBar />
        </div>
      </div>
    </section>
  )
}
