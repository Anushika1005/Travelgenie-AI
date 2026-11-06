import { Link, useLocation } from 'react-router-dom'

export default function AuthSuccessPage({ mode }) {
  const location = useLocation()
  const isSignup = mode === 'signup'
  const completed = location.state?.demoCompleted === true
  const name = location.state?.name

  // Opening this URL directly should not claim that a form succeeded.
  if (!completed) {
    return (
      <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12">
        <section className="w-full max-w-lg rounded-2xl bg-white/90 p-8 text-center shadow-lg">
          <h1 className="text-3xl font-bold">
            {isSignup ? 'Try the sign-up demo' : 'Try the login demo'}
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            Complete the form to preview its success screen.
          </p>

          <Link
            to={isSignup ? '/signup' : '/login'}
            className="primary-button mt-6"
          >
            Open Form
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12 sm:py-16">
      <section
        aria-labelledby="success-heading"
        className="w-full max-w-2xl rounded-2xl border border-white/35 bg-[#c9b98f]/55 px-6 py-12 text-center shadow-lg backdrop-blur-sm sm:px-12 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#a7e4df] text-4xl font-bold text-[#247989]"
        >
          ✓
        </div>

        {isSignup && name && (
          <p className="mt-6 text-sm font-semibold text-[#245b65]">
            Hello, {name}
          </p>
        )}

        <h1
          id="success-heading"
          className="mt-5 text-3xl font-bold leading-tight sm:text-4xl"
        >
          {isSignup
            ? 'Your journey begins here!'
            : 'Welcome back, explorer!'}
        </h1>

        <p className="mx-auto mt-5 max-w-lg leading-7 text-[#374c51]">
          {isSignup
            ? "You're all set to explore the prototype! Here's to new places, unforgettable moments, and wonderful discoveries."
            : 'Your next beautiful journey is waiting to be discovered.'}
        </p>

        <Link
          to="/#overview"
          className="primary-button mt-8"
        >
          {isSignup
            ? 'Start My Adventure'
            : 'Explore My Dashboard'}
        </Link>

        <p className="mt-5 text-sm text-[#374c51]">
          Your next adventure is just a click away.
        </p>

        <p className="mt-8 border-t border-[#887956]/30 pt-4 text-xs leading-5 text-[#374c51]">
          Demo form completed. Real authentication will be connected
          when the backend is implemented.
        </p>
      </section>
    </main>
  )
}