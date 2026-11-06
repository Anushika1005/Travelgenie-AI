import { Link } from 'react-router-dom'

export default function PendingPage({ title }) {
  return (
    <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-16">
      <section className="w-full max-w-xl rounded-2xl border border-white/70 bg-white/90 p-8 text-center shadow-lg">
        <p className="text-sm font-semibold text-[#247989]">
          FRONTEND DEVELOPMENT
        </p>

        <h1 className="mt-4 text-4xl font-bold">{title}</h1>

        <p className="mt-5 leading-7 text-slate-600">
          This route is ready. We will add its prototype screen in the
          next implementation stage.
        </p>

        <Link to="/#home" className="primary-button mt-7">
          Return to Home
        </Link>
      </section>
    </main>
  )
}