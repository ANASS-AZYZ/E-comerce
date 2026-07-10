export default function DashboardLayout({ sidebarCollapsed, sidebar, header, children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {sidebar}

      <div className={`${sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'} flex min-h-screen flex-1 flex-col transition-all duration-300`}>
        {header}

        <main className="flex-1 overflow-y-auto px-4 pb-4 pt-8 sm:px-5 sm:pb-5 sm:pt-10 lg:px-8 lg:pb-8 lg:pt-12">
          {children}
        </main>
      </div>
    </div>
  )
}
