import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import heroImage from '../assets/hero.png'

const PRIMARY = '#1D4ED8'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f3f4f6] text-slate-900">
      <div className="mx-auto w-full max-w-[1320px] px-4 pb-10 pt-4 sm:px-6 md:px-10 md:pt-6 lg:pt-8">
        <Header />

        <section className="mt-8 grid items-center gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-14">
          <div className="max-w-xl">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-5xl md:text-6xl">
              Selling online has never been easier
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
              Start your online store in a few clicks and take advantage of our
              powerful e-commerce tools to build a profitable business
            </p>

            <ul className="mt-8 space-y-4 text-lg text-slate-700">
              {[
                'Easy and intuitive store setup',
                'No charge until you succeed',
                'All the e-commerce tools you need in one place',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 shrink-0" size={22} style={{ color: PRIMARY }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              to="/signup"
              className="mt-10 inline-flex rounded-xl px-8 py-4 text-lg font-semibold text-white transition hover:opacity-95"
              style={{ backgroundColor: PRIMARY }}
            >
              Get Started
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-[620px]">
            <img
              src={heroImage}
              alt="Entrepreneur working on a laptop"
              className="h-auto w-full rounded-2xl object-cover shadow-xl"
            />

            <div className="absolute left-3 top-8 w-[190px] rounded-xl bg-white/95 p-3 shadow-lg backdrop-blur sm:left-4 sm:top-10 sm:w-[230px] sm:p-4">
              <p className="text-sm font-semibold text-slate-500">Total Balance</p>
              <div className="mt-2 h-2 w-full rounded-full bg-slate-200">
                <div className="h-full w-2/3 rounded-full" style={{ backgroundColor: PRIMARY }} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="h-7 w-11 rounded-md bg-slate-100" />
                <div className="text-xs tracking-wider" style={{ color: PRIMARY }}>★★★★★</div>
              </div>
            </div>

            <div className="absolute -left-1 bottom-16 flex flex-col gap-2 sm:-left-2">
              <span className="rounded-lg bg-white/95 px-4 py-2 text-xl font-bold text-indigo-500 shadow-md">stripe</span>
              <span className="rounded-lg bg-white/95 px-4 py-2 text-xl font-extrabold text-blue-600 shadow-md">VISA</span>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-10 grid max-w-[620px] grid-cols-1 divide-y divide-slate-200 rounded-xl bg-transparent text-center sm:mt-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:mx-0 lg:mt-8">
          <div className="py-4 sm:py-5">
            <p className="text-4xl font-bold text-slate-800">+400K</p>
            <p className="mt-1 text-2xl text-slate-600">Active stores</p>
          </div>
          <div className="py-4 sm:py-5">
            <p className="text-4xl font-bold text-slate-800">+166</p>
            <p className="mt-1 text-2xl text-slate-600">Served countries</p>
          </div>
          <div className="py-4 sm:py-5">
            <p className="text-4xl font-bold text-slate-800">+20%</p>
            <p className="mt-1 text-2xl text-slate-600">Conversion rate</p>
          </div>
        </section>
      </div>
    </div>
  )
}
