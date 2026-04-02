export default function OverviewHeader({ firstName, rangeTabs, range, onRangeChange }) {
  return (
    <section>
      <div className="mb-16 text-center sm:mb-20 lg:mb-24">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl lg:text-4xl">
          Welcome back <span className="text-[#1D4ED8]">{firstName.toUpperCase()}</span>,
        </h1>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        {rangeTabs.map((tab) => {
          const active = range === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onRangeChange(tab.key)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
