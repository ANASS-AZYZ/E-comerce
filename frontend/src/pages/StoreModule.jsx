import { ChevronDown, Download, Home, ImagePlus, Info, LayoutTemplate, Plus, Settings2, ShoppingCart, Tag, Upload, Trash2, Pencil, X } from 'lucide-react'
import { useMemo, useState } from 'react'

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${checked ? 'bg-primary' : 'bg-slate-200'}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )
}

function TabHeader({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-8 border-b border-slate-200 px-6">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`border-b-2 py-4 text-sm font-medium tracking-tight transition ${active === tab.key ? 'border-primary text-primary' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

function UploadBox({ hint }) {
  return (
    <div>
      {hint ? (
        <div className="mb-3 rounded-lg border border-blue-200 bg-primary-tint px-4 py-3 text-sm text-primary">
          <p className="inline-flex items-center gap-2"><Info size={16} />{hint}</p>
        </div>
      ) : null}
      <div className="grid min-h-[170px] place-items-center rounded-xl border border-slate-200 bg-white text-slate-500">
        <div className="text-center">
          <Upload size={44} className="mx-auto mb-2" />
          <p className="text-base">Choose file to upload</p>
        </div>
      </div>
    </div>
  )
}

function ThemeDesigner() {
  const [themeSection, setThemeSection] = useState('theme-settings')
  const [headerTab, setHeaderTab] = useState('mobile-header')
  const [productTab, setProductTab] = useState('sections')
  const [homeTab, setHomeTab] = useState('slides')
  const [showSlideModal, setShowSlideModal] = useState(false)
  const [overlay, setOverlay] = useState(false)
  const [titleEnabled, setTitleEnabled] = useState(true)
  const [imagesEnabled, setImagesEnabled] = useState(true)
  const [priceEnabled, setPriceEnabled] = useState(true)
  const [variantsEnabled, setVariantsEnabled] = useState(true)
  const [scarcityEnabled, setScarcityEnabled] = useState(true)

  const themeMenus = [
    { key: 'theme-settings', label: 'Theme settings', icon: Settings2 },
    { key: 'header-footer-settings', label: 'Header / Footer settings', icon: LayoutTemplate },
    { key: 'product-settings', label: 'Product settings', icon: Tag },
    { key: 'checkout-settings', label: 'Checkout settings', icon: ShoppingCart },
    { key: 'cart-bottom-banner', label: 'Cart bottom banner', icon: ImagePlus },
    { key: 'homepage-settings', label: 'Homepage settings', icon: Home },
  ]

  return (
    <section className="font-sans antialiased">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Theme</h1>

      <div className="mt-4 rounded-xl border border-blue-200 bg-primary-tint px-4 py-3 text-sm text-primary">
        <p className="inline-flex items-center gap-2"><Info size={16} />Apart from checkout settings, all other settings on this page do not apply to new themes.</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <article className="rounded-xl border border-slate-200 bg-white p-3">
          <nav className="space-y-1">
            {themeMenus.map((item) => {
              const Icon = item.icon
              const active = themeSection === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setThemeSection(item.key)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${active ? 'bg-primary text-white' : 'text-slate-500 hover:bg-primary-tint hover:text-primary'}`}
                >
                  <Icon size={20} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white">
          {themeSection === 'theme-settings' ? (
            <div className="p-6">
              <section className="rounded-xl border border-slate-200">
                <header className="border-b border-slate-200 px-4 py-3 text-xl font-semibold text-slate-900">Logo & favicon</header>
                <p className="px-4 py-4 text-lg text-slate-600">Looking for the logo and favicon settings? They were moved to the settings page. Click <a href="#" className="font-semibold text-primary">here</a> to modify them.</p>
              </section>

              <section className="mt-4 rounded-xl border border-slate-200">
                <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 text-lg font-semibold text-slate-900">
                  <ChevronDown size={18} /> Recommended fonts
                </header>
                <div className="p-4">
                  <label className="text-sm font-medium text-slate-700">Menu section font</label>
                  <select className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-lg text-slate-700">
                    <option>Cairo</option>
                    <option>Lato</option>
                  </select>

                  <label className="mt-3 block text-sm font-medium text-slate-700">Preview</label>
                  <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-lg text-slate-600">
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                  </div>
                </div>
              </section>
            </div>
          ) : null}

          {themeSection === 'header-footer-settings' ? (
            <div>
              <TabHeader
                tabs={[
                  { key: 'mobile-header', label: 'Mobile header' },
                  { key: 'desktop-header', label: 'Desktop header' },
                  { key: 'footer', label: 'Footer' },
                  { key: 'desktop-notice', label: 'Desktop notice bar' },
                  { key: 'mobile-notice', label: 'Mobile notice bar' },
                ]}
                active={headerTab}
                onChange={setHeaderTab}
              />

              <div className="p-6">
                <div className="rounded-xl border border-slate-200 bg-black p-4 text-white">Header preview</div>
                <p className="mt-3 text-lg text-slate-700">Drop unwanted items here</p>
                <div className="mt-2 rounded-xl border-2 border-dashed border-slate-300 bg-black p-8" />

                <div className="mt-4 grid gap-3 md:grid-cols-4">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Header background</span>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
                      <input type="color" defaultValue="#000000" className="h-9 w-12 rounded border border-slate-200" />
                      <input defaultValue="#000000FF" className="w-full text-sm outline-none" />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Header buttons color</span>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
                      <input type="color" defaultValue="#00B2CC" className="h-9 w-12 rounded border border-slate-200" />
                      <input defaultValue="#00B2CCFF" className="w-full text-sm outline-none" />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Header border</span>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5">
                      <span>Enable</span>
                      <Toggle checked={true} onChange={() => {}} />
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Header border color</span>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
                      <input type="color" defaultValue="#FFFFFF" className="h-9 w-12 rounded border border-slate-200" />
                      <input defaultValue="#FFFFFFFF" className="w-full text-sm outline-none" />
                    </div>
                  </label>
                </div>
              </div>
            </div>
          ) : null}

          {themeSection === 'product-settings' ? (
            <div>
              <TabHeader
                tabs={[
                  { key: 'sections', label: 'Sections' },
                  { key: 'stock', label: 'Stock, visitors & countdown' },
                  { key: 'advanced', label: 'Advanced' },
                  { key: 'styles', label: 'Styles' },
                ]}
                active={productTab}
                onChange={setProductTab}
              />

              <div className="space-y-4 p-6">
                {[
                  { label: 'Title', value: titleEnabled, setter: setTitleEnabled },
                  { label: 'Images', value: imagesEnabled, setter: setImagesEnabled },
                  { label: 'Price', value: priceEnabled, setter: setPriceEnabled },
                  { label: 'Variants', value: variantsEnabled, setter: setVariantsEnabled },
                  { label: 'Scarcity', value: scarcityEnabled, setter: setScarcityEnabled },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
                    <span className="text-sm font-medium text-slate-700">{item.label}</span>
                    <Toggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {themeSection === 'checkout-settings' ? (
            <div className="p-6">
              <section className="rounded-xl border border-slate-200 bg-gradient-to-r from-primary-tint to-slate-50 px-6 py-6">
                <h3 className="text-2xl font-semibold text-slate-900">A new way to customize your checkout page</h3>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">Customize your checkout's appearance. Control colors, add your branding, and adjust layout options. No custom code needed.</p>
                <button type="button" className="mt-4 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Start customizing</button>
              </section>

              <section className="mt-4 rounded-xl border border-slate-200">
                <header className="border-b border-slate-200 px-4 py-3 text-xl font-semibold text-slate-900">Page font</header>
                <div className="p-4">
                  <label className="text-sm font-medium text-slate-700">Font family</label>
                  <select className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-lg text-slate-700"><option>Lato</option></select>
                </div>
              </section>
            </div>
          ) : null}

          {themeSection === 'cart-bottom-banner' ? (
            <div className="p-6">
              <UploadBox hint="Note: Cart bottom banner image size should be 1064 x 132" />
            </div>
          ) : null}

          {themeSection === 'homepage-settings' ? (
            <div className="p-6">
              <section className="rounded-xl border border-slate-200">
                <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ChevronDown size={18} />
                    <h3 className="text-xl font-semibold text-slate-900">Section Slider</h3>
                  </div>
                  <button type="button" className="rounded-full bg-red-500 p-2 text-white"><Trash2 size={16} /></button>
                </header>

                <TabHeader tabs={[{ key: 'slides', label: 'Slides' }, { key: 'settings', label: 'Settings' }]} active={homeTab} onChange={setHomeTab} />

                {homeTab === 'slides' ? (
                  <div className="p-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      {[1, 2].map((card) => (
                        <div key={card} className="relative overflow-hidden rounded-xl border border-slate-200">
                          <div className="h-40 bg-cyan-500/90" />
                          <div className="absolute right-2 top-2 flex flex-col gap-2">
                            <button type="button" className="rounded-full bg-white p-1.5 text-primary"><Trash2 size={14} /></button>
                            <button type="button" className="rounded-full bg-white p-1.5 text-primary"><Pencil size={14} /></button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button type="button" onClick={() => setShowSlideModal(true)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-hover">
                      <Plus size={18} /> Add slide
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4 p-4 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-slate-700">Change slides every</span>
                      <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"><option>5 seconds</option></select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-slate-700">Custom height (Desktop only)</span>
                      <div className="flex rounded-xl border border-slate-200">
                        <input className="w-full px-3 py-2.5 text-sm" />
                        <span className="border-l border-slate-200 px-3 py-2.5">px</span>
                      </div>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-slate-700">Text size</span>
                      <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"><option>Medium</option></select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-slate-700">Format</span>
                      <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"><option>Horizontal</option></select>
                    </label>
                    <label className="block md:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-slate-700">Overlay</span>
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5">
                        <span className="text-slate-600">Enable overlay</span>
                        <Toggle checked={overlay} onChange={setOverlay} />
                      </div>
                    </label>
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </article>
      </div>

      <div className="sticky bottom-0 mt-6 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        <div className="flex justify-end gap-2">
          <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"><Upload size={16} />Import</button>
          <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"><Download size={16} />Export</button>
          <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"><Upload size={16} />Save</button>
        </div>
      </div>

      {showSlideModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <article className="w-full max-w-5xl rounded-xl border border-slate-200 bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="text-2xl font-semibold text-slate-900">Add new slide</h3>
              <button type="button" onClick={() => setShowSlideModal(false)} className="rounded p-1 text-slate-500 hover:bg-slate-100"><X size={22} /></button>
            </header>

            <div className="grid gap-4 p-4 md:grid-cols-2">
              <UploadBox hint="Desktop: Slideshow image must be 1600px x 500px" />
              <UploadBox hint="Mobile: Slideshow image must be 500px x 250px" />
            </div>

            <div className="grid gap-3 px-4 pb-4 md:grid-cols-2">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
                <input type="color" defaultValue="#000000" className="h-9 w-12 rounded border border-slate-200" />
                <input defaultValue="#000000" className="w-full text-sm outline-none" />
                <input placeholder="Heading" className="w-full text-sm outline-none" />
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-2">
                <input type="color" defaultValue="#000000" className="h-9 w-12 rounded border border-slate-200" />
                <input defaultValue="#000000" className="w-full text-sm outline-none" />
                <input placeholder="Sub heading" className="w-full text-sm outline-none" />
              </div>
              <input placeholder="Link" className="md:col-span-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            </div>

            <footer className="flex justify-end border-t border-slate-200 px-4 py-3">
              <button type="button" onClick={() => setShowSlideModal(false)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Add</button>
            </footer>
          </article>
        </div>
      ) : null}
    </section>
  )
}

function GenericStoreView({ title }) {
  return (
    <section className="font-sans antialiased">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <article className="mt-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-lg text-slate-600">This section is ready for configuration.</p>
      </article>
    </section>
  )
}

export default function StoreModule({ section = 'theme' }) {
  if (section === 'theme') {
    return <ThemeDesigner />
  }

  if (section === 'themes') {
    return <GenericStoreView title="Themes" />
  }

  if (section === 'menus') {
    return <GenericStoreView title="Menus" />
  }

  if (section === 'languages') {
    return <GenericStoreView title="Languages" />
  }

  if (section === 'pages') {
    return <GenericStoreView title="Pages" />
  }

  if (section === 'funnels') {
    return <GenericStoreView title="Funnels" />
  }

  if (section === 'domains') {
    return <GenericStoreView title="Domains" />
  }

  return <ThemeDesigner />
}
