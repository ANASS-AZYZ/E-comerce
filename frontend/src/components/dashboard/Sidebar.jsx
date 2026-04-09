import { useEffect, useState } from 'react'
import {
  AppWindow,
  CircleDollarSign,
  CircleHelp,
  FileText,
  Globe,
  LayoutDashboard,
  LineChart,
  Lock,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  TicketPercent,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

const items = [
  { label: 'Home', to: '/dashboard', icon: Globe },
  { label: 'Account', to: '/dashboard/account', icon: Settings },
  { label: 'Security', to: '/dashboard/security', icon: Lock },
  { label: 'Payments', to: '/dashboard/payments', icon: Wallet },
  { label: 'Support', to: '/dashboard/support', icon: CircleHelp },
]

const getStoreItems = (storeId) => [
  { label: 'Dashboard', to: `/dashboard/stores/${storeId}`, icon: LayoutDashboard },
  { label: 'Orders', to: `/dashboard/stores/${storeId}/orders`, icon: ShoppingBag },
  { label: 'Products', to: `/dashboard/stores/${storeId}/products`, icon: Package },
  { label: 'Up Sells', to: `/dashboard/stores/${storeId}/up-sells`, icon: TrendingUp },
  { label: 'Coupons', to: `/dashboard/stores/${storeId}/coupons`, icon: TicketPercent },
  { label: 'Customers', to: `/dashboard/stores/${storeId}/customers`, icon: Users },
  { label: 'Store', to: `/dashboard/stores/${storeId}/store`, icon: Store },
  { label: 'Insights', to: `/dashboard/stores/${storeId}/insights`, icon: LineChart },
  { label: 'Invoices', to: `/dashboard/stores/${storeId}/invoices`, icon: FileText },
  { label: 'Apps', to: `/dashboard/stores/${storeId}/apps`, icon: AppWindow },
]

const getStoreFooterItems = (storeId) => [
  { label: 'Affiliate', to: `/dashboard/stores/${storeId}/affiliate`, icon: CircleDollarSign },
  { label: 'Support', to: `/dashboard/stores/${storeId}/support`, icon: CircleHelp },
  { label: 'Settings', to: `/dashboard/stores/${storeId}/settings`, icon: Settings },
]

export default function Sidebar({
  mobileOpen,
  setMobileOpen,
  onLogout,
  onCollapseChange,
  variant = 'default',
  storeId,
  storeName = 'Store',
  storeSlug = '',
  ordersCount = 0,
}) {
  const location = useLocation()
  const isStoreVariant = variant === 'store'
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    if (isStoreVariant && onCollapseChange) {
      onCollapseChange(isCollapsed)
    }
  }, [isStoreVariant, isCollapsed, onCollapseChange])

  const navItemClassName = ({ isActive }) =>
    `flex items-center ${isCollapsed && isStoreVariant ? 'justify-center px-0' : 'gap-3 px-3.5'} rounded-xl py-2.5 text-sm font-medium leading-none transition-all duration-200 ${
      isActive
        ? isStoreVariant
          ? 'bg-primary/25 text-white'
          : 'bg-primary text-white shadow-sm'
        : isStoreVariant
          ? 'text-slate-300 hover:bg-primary/20 hover:text-white'
          : 'text-slate-500 hover:bg-primary-tint hover:text-primary'
    }`

  const sidebarItems = isStoreVariant ? getStoreItems(storeId) : items

  if (isStoreVariant) {
    const footerItems = getStoreFooterItems(storeId)

    return (
      <>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm lg:hidden"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={16} />
          Menu
        </button>

        {mobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`fixed left-0 top-0 z-40 flex h-screen ${isCollapsed ? 'w-20' : 'w-64'} transform flex-col bg-[#0f172a] font-sans antialiased text-slate-100 transition-all duration-300 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className={`flex h-16 items-center border-b border-white/10 ${isCollapsed ? 'justify-center px-2' : 'px-5'}`}>
            <button
              type="button"
              className="rounded-md p-1 text-slate-200 hover:bg-slate-700"
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <Menu size={18} />
            </button>

            {!isCollapsed ? (
            <a
              href={`https://store-y.shop/${storeSlug || storeName.toLowerCase()}`}
              target="_blank"
              rel="noreferrer"
              className="ml-3 truncate text-3xl font-semibold text-white hover:text-slate-100"
              title="Open storefront"
            >
              {storeName}
            </a>
            ) : null}

            <button
              type="button"
              className="ml-auto rounded-md p-1 text-slate-200 hover:bg-slate-700 lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex grow flex-col px-2 py-3">
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon
                const ordersSectionActive = location.pathname.includes(`/dashboard/stores/${storeId}/orders`)
                const productsSectionActive = location.pathname.includes(`/dashboard/stores/${storeId}/products`)
                const upSellsSectionActive = location.pathname.includes(`/dashboard/stores/${storeId}/up-sells`)
                const couponsSectionActive = location.pathname.includes(`/dashboard/stores/${storeId}/coupons`)
                const customersSectionActive = location.pathname.includes(`/dashboard/stores/${storeId}/customers`)
                const storeSectionActive = location.pathname.includes(`/dashboard/stores/${storeId}/store`) || location.pathname.includes(`/dashboard/stores/${storeId}/store-settings`)
                const hasNestedRoutes = item.label === 'Orders' || item.label === 'Products' || item.label === 'Up Sells' || item.label === 'Coupons' || item.label === 'Customers' || item.label === 'Store'
                return (
                  <div key={item.label}>
                    <NavLink to={item.to} end={!hasNestedRoutes} className={navItemClassName} title={isCollapsed ? item.label : undefined}>
                      {({ isActive }) => (
                        <>
                          <Icon size={20} className={isActive ? 'text-white' : 'text-slate-300'} />
                          {!isCollapsed ? (
                            <span className="flex items-center gap-2">
                              {item.label}
                              {item.label === 'Orders' && ordersCount > 0 ? (
                                <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white">{ordersCount}</span>
                              ) : null}
                            </span>
                          ) : null}
                        </>
                      )}
                    </NavLink>

                    {!isCollapsed && item.label === 'Orders' && ordersSectionActive ? (
                      <div className="ml-9 mt-1 space-y-1">
                        <NavLink
                          to={`/dashboard/stores/${storeId}/orders`}
                          end
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          All Orders
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/orders/new`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          New Order
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/orders/abandoned`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Abandoned Carts
                        </NavLink>
                      </div>
                    ) : null}

                    {!isCollapsed && item.label === 'Products' && productsSectionActive ? (
                      <div className="ml-9 mt-1 space-y-1">
                        <NavLink
                          to={`/dashboard/stores/${storeId}/products`}
                          end
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          All Products
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/products/new`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          New Product
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/products/categories`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Categories
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/products/reviews`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Reviews
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/products/inventory`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Inventory
                        </NavLink>
                      </div>
                    ) : null}

                    {!isCollapsed && item.label === 'Up Sells' && upSellsSectionActive ? (
                      <div className="ml-9 mt-1 space-y-1">
                        <NavLink
                          to={`/dashboard/stores/${storeId}/up-sells`}
                          end
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          All Up Sells
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/up-sells/new`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          New Up Sell
                        </NavLink>
                      </div>
                    ) : null}

                    {!isCollapsed && item.label === 'Coupons' && couponsSectionActive ? (
                      <div className="ml-9 mt-1 space-y-1">
                        <NavLink
                          to={`/dashboard/stores/${storeId}/coupons`}
                          end
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          All Coupons
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/coupons/new`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          New Coupon
                        </NavLink>
                      </div>
                    ) : null}

                    {!isCollapsed && item.label === 'Customers' && customersSectionActive ? (
                      <div className="ml-9 mt-1 space-y-1">
                        <NavLink
                          to={`/dashboard/stores/${storeId}/customers`}
                          end
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          All Customers
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/customers/new`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          New Customer
                        </NavLink>
                      </div>
                    ) : null}

                    {!isCollapsed && item.label === 'Store' && storeSectionActive ? (
                      <div className="ml-9 mt-1 space-y-1">
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/theme`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Theme
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/themes`}
                          className={({ isActive }) => `flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Themes
                          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">New</span>
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/menus`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Menus
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/languages`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Languages
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/pages`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Pages
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/funnels`}
                          className={({ isActive }) => `flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Funnels
                          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">New</span>
                        </NavLink>
                        <NavLink
                          to={`/dashboard/stores/${storeId}/store/domains`}
                          className={({ isActive }) => `block rounded-lg px-2 py-1.5 text-sm font-medium transition ${isActive ? 'bg-primary text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                          Domains
                        </NavLink>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </nav>

            <nav className="mt-16 space-y-1 border-t border-white/10 pt-4">
              {footerItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink key={item.label} to={item.to} end className={navItemClassName} title={isCollapsed ? item.label : undefined}>
                    {({ isActive }) => (
                      <>
                        <Icon size={20} className={isActive ? 'text-white' : 'text-slate-300'} />
                        {!isCollapsed ? item.label : null}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        </aside>
      </>
    )
  }

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm md:hidden"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={16} />
        Menu
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-72 transform flex-col font-sans antialiased ${
          isStoreVariant
            ? 'border-r border-slate-700 bg-slate-900 p-3 md:top-12 md:h-[calc(100vh-3rem)] md:rounded-none md:border-r'
            : 'border-r border-gray-200 bg-white p-4 md:top-0 md:rounded-2xl md:border'
        } transition-transform md:sticky md:w-full md:transform-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="mb-3 flex items-center justify-between md:hidden">
          <p className={`text-lg font-semibold ${isStoreVariant ? 'text-white' : 'text-gray-900'}`}>Menu</p>
          <button
            type="button"
            className={`rounded-md p-1 ${isStoreVariant ? 'text-slate-200 hover:bg-slate-700' : 'text-gray-500 hover:bg-gray-100'}`}
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex grow flex-col">
          {isStoreVariant ? (
            <div className="mb-3 rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-slate-100">
              <p className="truncate text-xl font-semibold">{storeName}</p>
            </div>
          ) : null}

          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink key={item.label} to={item.to} end className={navItemClassName}>
                  {({ isActive }) => (
                    <>
                      <Icon size={20} className={isActive ? 'text-white' : 'text-slate-400'} />
                      <span className="flex items-center gap-2">
                        {item.label}
                        {isStoreVariant && item.label === 'Orders' && ordersCount > 0 ? (
                          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white">{ordersCount}</span>
                        ) : null}
                      </span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              isStoreVariant
                ? 'border border-slate-700 text-slate-100 hover:bg-slate-700'
                : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <LogOut size={16} />
            Log out
          </button>

          <article className={`mt-auto rounded-2xl border border-gray-200 bg-white p-4 shadow-sm ${isStoreVariant ? 'hidden' : ''}`}>
            <div className="flex items-center gap-2">
              <h3 className="text-3xl font-semibold tracking-tight text-gray-900">Milestones</h3>
              <CircleHelp size={16} className="text-gray-400" />
            </div>

            <div className="mt-6 flex flex-col items-center">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-gray-100 text-gray-400">
                <ShieldCheck size={34} />
              </div>

              <div className="mt-8 w-full text-sm font-semibold text-gray-700">
                <div className="flex items-center justify-between">
                  <span>$0</span>
                  <span>$1K</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-gray-200">
                  <div className="h-2 w-[72%] rounded-full bg-amber-500" />
                </div>
              </div>

              <div className="mt-4 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                Bronze
              </div>
            </div>
          </article>
        </div>
      </aside>
    </>
  )
}
