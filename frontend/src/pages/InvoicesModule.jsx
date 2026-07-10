import { Download, Eye, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { DEFAULT_CURRENCY, formatMoney } from '../services/currency'

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-2 px-4 py-3 text-2xl transition ${active ? 'border-primary font-semibold text-primary' : 'border-transparent text-slate-700 hover:text-slate-900'}`}
    >
      {children}
    </button>
  )
}

function EmptyState({ title, subtitle }) {
  return (
    <div className="grid min-h-[480px] place-items-center text-center">
      <div>
        <div className="mx-auto grid h-52 w-52 place-items-center rounded-full border border-slate-200 bg-white text-primary">
          <ReceiptText size={72} />
        </div>
        <p className="mt-6 text-4xl font-semibold text-slate-900">{title}</p>
        <p className="mt-2 text-xl text-slate-500">{subtitle}</p>
      </div>
    </div>
  )
}

export default function InvoicesModule({ currency = DEFAULT_CURRENCY }) {
  const [tab, setTab] = useState('payable')
  const creditAmount = formatMoney(1, currency)

  const tabLabel = {
    payable: {
      title: 'You have no invoices to pay.',
      subtitle: 'Your due invoices will be listed here.',
    },
    paid: {
      title: 'You do not have a paid invoice yet.',
      subtitle: '',
    },
    ai: {
      title: 'No AI credit purchases yet',
      subtitle: 'Purchase AI credits to generate images for your products. Buy AI credits',
    },
  }

  return (
    <section>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Invoices{tab === 'credit' ? ' (1)' : ''}</h1>

      <article className="mt-5 rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center border-b border-slate-200">
          <TabButton active={tab === 'payable'} onClick={() => setTab('payable')}>Payable</TabButton>
          <TabButton active={tab === 'paid'} onClick={() => setTab('paid')}>Paid</TabButton>
          <TabButton active={tab === 'credit'} onClick={() => setTab('credit')}>Credit</TabButton>
          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-2xl transition ${tab === 'ai' ? 'border-primary font-semibold text-primary' : 'border-transparent text-slate-700 hover:text-slate-900'}`}
          >
            AI Credit
            <span className="rounded-md bg-primary px-1.5 py-0.5 text-xs font-semibold text-white">New</span>
          </button>
        </div>

        {tab === 'credit' ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Creation date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100">
                  <td className="px-4 py-3">Purchased balance {creditAmount}</td>
                  <td className="px-4 py-3">2024-08-24 17:59:28</td>
                  <td className="px-4 py-3"><span className="rounded-md bg-emerald-100 px-3 py-1 font-semibold text-emerald-600">Paid</span></td>
                  <td className="px-4 py-3">{creditAmount}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Eye size={16} /></button>
                      <button type="button" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Download size={16} /></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title={tabLabel[tab].title} subtitle={tabLabel[tab].subtitle} />
        )}
      </article>
    </section>
  )
}
