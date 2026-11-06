import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const inputClass =
  'mt-2 min-h-12 w-full rounded-full border border-[#c7bda5] ' +
  'bg-[#faf8f0] px-5 py-3 text-[#172d38] ' +
  'focus:border-[#247989] focus:outline-2 focus:outline-[#247989]'

export default function AuthPage({ mode }) {
  const navigate = useNavigate()
  const isSignup = mode === 'signup'

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isSignup && !form.name.trim()) {
      setError('Please enter your name.')
      return
    }

    if (!form.email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (isSignup && form.password.length < 8) {
      setError('Please use a password with at least 8 characters.')
      return
    }

    if (isSignup && form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    // Frontend demonstration only.
    // We do not save passwords or authenticate users here.
    navigate(isSignup ? '/signup-success' : '/login-success', {
      replace: true,
      state: {
        demoCompleted: true,
        name: isSignup ? form.name.trim() : '',
      },
    })
  }

  return (
    <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12 sm:py-16">
      <section
        aria-labelledby="auth-heading"
        className="w-full max-w-md rounded-2xl border border-white/35 bg-[#c9b98f]/55 px-6 py-9 shadow-lg backdrop-blur-sm sm:px-10 sm:py-11"
      >
        <div className="mb-7 text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-[#245b65]">
            YOUR NEXT JOURNEY STARTS HERE
          </p>

          <h1
            id="auth-heading"
            className="mt-3 text-3xl font-bold sm:text-4xl"
          >
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            {isSignup && (
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold"
                >
                  Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={80}
                  required
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete={isSignup ? 'email' : 'username'}
                value={form.email}
                onChange={handleChange}
                maxLength={254}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold"
              >
                {isSignup ? 'Create Password' : 'Password'}
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete={
                  isSignup ? 'new-password' : 'current-password'
                }
                value={form.password}
                onChange={handleChange}
                minLength={isSignup ? 8 : undefined}
                required
                aria-describedby={
                  isSignup ? 'password-help' : undefined
                }
                className={inputClass}
              />

              {isSignup && (
                <p
                  id="password-help"
                  className="mt-2 text-xs leading-5 text-[#374c51]"
                >
                  Use at least 8 characters.
                </p>
              )}
            </div>

            {isSignup && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold"
                >
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  required
                  className={inputClass}
                />
              </div>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="primary-button mt-7 w-full"
          >
            {isSignup ? 'Sign Up' : 'Login'}
          </button>

          <p className="mt-5 text-center text-sm leading-6">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}{' '}

            <Link
              to={isSignup ? '/login' : '/signup'}
              className="font-bold text-[#174c61] underline underline-offset-4"
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </Link>
          </p>

          <p className="mt-6 border-t border-[#887956]/30 pt-4 text-center text-xs leading-5 text-[#374c51]">
            Frontend demo only. Use sample details. No account is
            created and no password is saved.
          </p>
        </form>
      </section>
    </main>
  )
}