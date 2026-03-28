export default function StatsCard({ label, value }) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900">{value}</p>
    </article>
  )
}
