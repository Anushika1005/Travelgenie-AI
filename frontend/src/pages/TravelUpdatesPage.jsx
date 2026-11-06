import { useMemo, useState } from 'react'
import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import { useTrip } from '../context/useTrip'
import { buildDemoItinerary } from '../data/buildDemoItinerary'
import {
  formatTripDate,
  validateDates,
  validateDestination,
  validatePreferences,
} from '../data/tripHelpers'
import {
  getSavedTrips,
  saveTrip,
} from '../services/tripStorage'
import {
  applyWeatherSwap,
  getWorkingItinerary,
} from '../services/itinerarySession'

const panelClass =
  'rounded-2xl border border-white/60 bg-white/95 p-6 shadow-sm sm:p-8'

function DaySummary({ day, label }) {
  if (!day) return null

  return (
    <div className="mt-5 border-t border-[#c8d6d7] pt-5">
      <p className="text-xs font-bold uppercase tracking-wide text-[#247989]">
        {label}
      </p>

      <h3 className="mt-2 text-xl font-bold">
        {day.title}
      </h3>

      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
        {day.activities.map((activity, index) => (
          <li key={index}>
            <span className="font-semibold">
              {activity.time}
            </span>{' '}
            {activity.title}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function TravelUpdatesPage({ mode }) {
  const { trip } = useTrip()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const savedId = searchParams.get('saved')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const result = useMemo(() => {
    try {
      let base

      if (savedId) {
        base = getSavedTrips().find(
          (item) => item.id === savedId,
        )

        if (!base) {
          return {
            base: null,
            error: 'This saved trip could not be found.',
          }
        }
      } else {
        const validationError =
          validateDestination(trip) ||
          validateDates(trip) ||
          validatePreferences(trip)

        if (validationError) {
          return { base: null, error: validationError }
        }

        base = buildDemoItinerary(trip)
      }

      return {
        base,
        working: getWorkingItinerary(base),
        error: '',
      }
    } catch {
      return {
        base: null,
        error: 'The trip could not be loaded.',
      }
    }
  }, [savedId, trip])

  const tripQuery = savedId
    ? `?saved=${encodeURIComponent(savedId)}`
    : ''

  const itineraryPath = `/itinerary${tripQuery}`
  const suggestionsPath = `/suggestions${tripQuery}`
  const updatedPath = `/itinerary/updated${tripQuery}`

  if (!result.base) {
    return (
      <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12">
        <section className={`${panelClass} w-full max-w-xl`}>
          <h1 className="text-3xl font-bold">
            Trip details needed
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {result.error}
          </p>

          <Link
            to={savedId ? '/profile' : '/plan/review'}
            className="primary-button mt-6"
          >
            {savedId ? 'View Saved Trips' : 'Review Trip'}
          </Link>
        </section>
      </main>
    )
  }

  const { base, working } = result

  const canSwap = base.days.length >= 4
  const alreadyAdjusted = working.weatherAdjusted === true

  const titles = {
    weather: 'Weather & Navigation',
    suggestions: 'AI Suggested Itinerary Changes',
    updated: 'Updated Itinerary',
  }

  function handleApply() {
    setError('')

    try {
      applyWeatherSwap(base)
      navigate(updatedPath)
    } catch {
      setError(
        'The change could not be stored. Please check that browser storage is available and try again.',
      )
    }
  }

  function handleSave() {
    setError('')
    setMessage('')

    try {
      saveTrip(working)
      setMessage('Updated trip saved in this browser.')
    } catch {
      setError(
        'The updated trip could not be saved. Browser storage may be unavailable or full.',
      )
    }
  }

  return (
    <main className="map-background min-h-[calc(100svh-80px)] px-5 py-10 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-2xl bg-[#faf7ef]/85 p-6 sm:p-8">
          <p className="text-xs font-bold tracking-widest text-[#247989]">
            YOUR JOURNEY, ADAPTED
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            {titles[mode]}
          </h1>

          <p className="mt-4 leading-7 text-[#374c51]">
            {base.destination} ·{' '}
            {formatTripDate(base.departureDate)} –{' '}
            {formatTripDate(base.returnDate)}
          </p>
        </header>

        <p className="mt-5 rounded-xl bg-[#fff6dd]/95 p-4 text-sm leading-6">
          Prototype demonstration: no live forecast, weather
          monitoring, route calculation or AI analysis is running.
          This example swaps outdoor and indoor activities between
          Day 2 and Day 4.
        </p>

        {mode === 'weather' && (
          <>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className={panelClass}>
                <h2 className="text-2xl font-bold">
                  Explore Your Destination
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  Open Google Maps to explore{' '}
                  {base.destination}. Live directions and travel
                  times are not embedded in this frontend.
                </p>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    base.destination,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="primary-button mt-6"
                >
                  Open Google Maps ↗
                </a>

                <p className="mt-3 text-xs leading-6 text-slate-600">
                  Opens the destination in a new tab.
                </p>
              </section>

              <section className={panelClass}>
                <p className="text-xs font-bold uppercase tracking-wide text-[#92621c]">
                  Illustrative Weather Advisory
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  Example: rain on Day 2
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  Imagine that heavy rain affects the outdoor plan.
                  An indoor day could be moved earlier, with outdoor
                  activities moved to Day 4.
                </p>

                <p className="mt-4 text-sm leading-6 text-slate-600">
                  Actual changes would also need suitable forecasts,
                  opening hours and transport information.
                </p>
              </section>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              {canSwap ? (
                <Link
                  to={
                    alreadyAdjusted
                      ? updatedPath
                      : suggestionsPath
                  }
                  className="primary-button bg-[#247989]"
                >
                  {alreadyAdjusted
                    ? 'View Applied Changes →'
                    : 'Review Example Suggestion →'}
                </Link>
              ) : (
                <p className="rounded-xl bg-white/95 p-5 leading-7">
                  This example needs at least four trip days.
                  Your current itinerary has {base.days.length}.
                </p>
              )}
            </div>
          </>
        )}

        {mode === 'suggestions' && (
          <>
            {!canSwap ? (
              <section className={`${panelClass} mt-6`}>
                <h2 className="text-2xl font-bold">
                  No applicable demo suggestion
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  The Day 2 / Day 4 swap needs at least four
                  itinerary days.
                </p>
              </section>
            ) : alreadyAdjusted ? (
              <section className={`${panelClass} mt-6`}>
                <h2 className="text-2xl font-bold">
                  This change is already applied
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  Your revised itinerary already includes the
                  example day swap.
                </p>

                <Link
                  to={updatedPath}
                  className="primary-button mt-6"
                >
                  View Updated Itinerary
                </Link>
              </section>
            ) : (
              <>
                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <section className={panelClass}>
                    <h2 className="text-2xl font-bold">
                      Original Itinerary
                    </h2>

                    <DaySummary
                      day={working.days[1]}
                      label="Day 2"
                    />

                    <DaySummary
                      day={working.days[3]}
                      label="Day 4"
                    />
                  </section>

                  <section className="rounded-2xl border border-[#9db8bd] bg-[#edf3f3]/95 p-6 sm:p-8">
                    <h2 className="text-2xl font-bold">
                      Suggested Itinerary
                    </h2>

                    <DaySummary
                      day={working.days[3]}
                      label="Day 2 · moved from Day 4"
                    />

                    <DaySummary
                      day={working.days[1]}
                      label="Day 4 · moved from Day 2"
                    />
                  </section>
                </div>

                <p className="mt-5 rounded-xl bg-white/90 p-4 text-sm leading-6">
                  Dates, travellers, budget and all other days stay
                  the same. This example does not recalculate
                  transport or booking costs.
                </p>

                <div className="mt-7 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={handleApply}
                    className="primary-button bg-[#247989]"
                  >
                    Apply Changes →
                  </button>

                  <Link
                    to={itineraryPath}
                    className="secondary-button"
                  >
                    Keep Original Plan →
                  </Link>
                </div>
              </>
            )}
          </>
        )}

        {mode === 'updated' && (
          <>
            {!alreadyAdjusted ? (
              <section className={`${panelClass} mt-6`}>
                <h2 className="text-2xl font-bold">
                  No changes applied yet
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  Review the example suggestion before accepting a
                  change.
                </p>

                <Link
                  to={suggestionsPath}
                  className="primary-button mt-6"
                >
                  Review Suggestion
                </Link>
              </section>
            ) : (
              <>
                <section className={`${panelClass} mt-6`}>
                  <h2 className="text-2xl font-bold">
                    Your Plan Has Been Updated
                  </h2>

                  <p className="mt-4 leading-7 text-slate-600">
                    Day 2 and Day 4 have been exchanged.
                    Other planned days remain unchanged.
                  </p>

                  <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <DaySummary
                      day={working.days[1]}
                      label="Updated Day 2"
                    />

                    <DaySummary
                      day={working.days[3]}
                      label="Updated Day 4"
                    />
                  </div>
                </section>

                <div className="mt-7 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="primary-button bg-[#247989]"
                  >
                    Save Updated Trip
                  </button>

                  <Link
                    to={itineraryPath}
                    className="secondary-button"
                  >
                    View Full Updated Itinerary
                  </Link>
                </div>
              </>
            )}
          </>
        )}

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mt-6 rounded-lg bg-[#e2f5ed] p-4 text-sm text-[#17563e]"
          >
            {message}{' '}
            <Link
              to="/profile"
              className="font-semibold underline"
            >
              View saved trips
            </Link>
          </p>
        )}

        <div className="mt-8">
          <Link
            to={itineraryPath}
            className="secondary-button"
          >
            ← Back to Itinerary
          </Link>
        </div>
      </div>
    </main>
  )
}