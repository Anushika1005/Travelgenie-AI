import { useMemo, useState } from 'react'
import {
  Link,
  useLocation,
  useSearchParams,
} from 'react-router-dom'

import { getWorkingItinerary } from '../services/itinerarySession'

import { useTrip } from '../context/useTrip'
import {
  buildDemoItinerary,
  formatMoney,
} from '../data/buildDemoItinerary'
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

export default function ItineraryPage() {
  const { trip } = useTrip()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const savedId = searchParams.get('saved')

  const [selectedDay, setSelectedDay] = useState(1)
  const [message, setMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  const savedResult = useMemo(() => {
    if (!savedId) {
      return { itinerary: null, error: '' }
    }

    try {
      const saved = getSavedTrips().find(
        (item) => item.id === savedId,
      )

      return {
        itinerary: saved ?? null,
        error: saved ? '' : 'This saved trip could not be found.',
      }
    } catch {
      return {
        itinerary: null,
        error: 'Your saved trip could not be loaded.',
      }
    }
  }, [savedId])

  const draftError =
    validateDestination(trip) ||
    validateDates(trip) ||
    validatePreferences(trip)

  const itinerary = useMemo(() => {
  const base = savedId
    ? savedResult.itinerary
    : draftError
      ? null
      : buildDemoItinerary(trip)

  return base ? getWorkingItinerary(base) : null
}, [savedId, savedResult.itinerary, draftError, trip])

  const activeDay =
    itinerary?.days.find((day) => day.day === selectedDay) ??
    itinerary?.days[0]

  function handleSave() {
    setMessage('')
    setSaveError('')

    try {
      saveTrip(itinerary)
      setMessage('Trip saved in this browser.')
    } catch {
      setSaveError(
        'The trip could not be saved. Your browser storage may be unavailable or full.',
      )
    }
  }

  if (!itinerary || !activeDay) {
    return (
      <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12">
        <section className="w-full max-w-xl rounded-2xl bg-white/95 p-8">
          <h1 className="text-3xl font-bold">
            {savedId ? 'Saved trip unavailable' : 'Complete your trip'}
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {savedId
              ? savedResult.error
              : draftError || 'Please complete the trip planner first.'}
          </p>

          <Link
            to={savedId ? '/profile' : '/plan/review'}
            className="primary-button mt-6"
          >
            {savedId ? 'View Saved Trips' : 'Review Trip Details'}
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main
      className="min-h-[calc(100svh-80px)] bg-cover bg-center"
      style={{
        backgroundImage: `linear-gradient(
          rgba(16, 45, 67, 0.22),
          rgba(16, 45, 67, 0.42)
        ), url("${itinerary.image}")`,
      }}
    >
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="bg-[#faf7ef]/95 p-5 lg:min-h-[calc(100svh-80px)]">
          <p className="brand text-xl font-bold">
            Your Travel Space
          </p>

          <nav
            aria-label="Trip navigation"
            className="mt-5 flex flex-wrap gap-2 lg:flex-col"
          >
            <Link
              to="/#overview"
              className="rounded-lg px-4 py-3 text-sm hover:bg-[#e2eeee]"
            >
              Overview
            </Link>

            <Link
              to={location.pathname + location.search}
              aria-current="page"
              className="rounded-lg bg-[#dceced] px-4 py-3 text-sm font-semibold text-[#175c70]"
            >
              My Itinerary
            </Link>

            <Link
              to="/#explore"
              className="rounded-lg px-4 py-3 text-sm hover:bg-[#e2eeee]"
            >
              Explore
            </Link>

            <Link
              to="/profile"
              className="rounded-lg px-4 py-3 text-sm hover:bg-[#e2eeee]"
            >
              Saved Trips
            </Link>
          </nav>
        </aside>

        <div className="min-w-0 px-5 py-8 sm:p-8">
          <header className="flex flex-wrap items-start justify-between gap-5 rounded-2xl bg-[#faf7ef]/90 p-6">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-widest text-[#247989]">
                YOUR PERSONALIZED ITINERARY
              </p>

              <h1 className="mt-3 break-words text-3xl font-bold sm:text-4xl">
                {itinerary.duration}{' '}
                {itinerary.duration === 1 ? 'Day' : 'Days'} in{' '}
                {itinerary.destination}
              </h1>

              <p className="mt-3 text-sm leading-6">
                {itinerary.travellers}{' '}
                {itinerary.travellers === 1
                  ? 'traveller'
                  : 'travellers'}{' '}
                · {itinerary.interests.join(', ')}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                {formatTripDate(itinerary.departureDate)} –{' '}
                {formatTripDate(itinerary.returnDate)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="primary-button"
            >
              Save Trip
            </button>
          </header>

          <p className="mt-5 rounded-lg bg-[#fff6dd]/95 p-4 text-sm leading-6">
            Sample itinerary for frontend demonstration. Activities,
            opening times, routes and prices have not been verified.
            Your selected style is {itinerary.travelStyle.toLowerCase()};
            sample activities are not generated by AI.
          </p>

          {itinerary.weatherAdjusted && (
            <p className="mt-4 rounded-lg bg-[#e2f5ed] p-4 text-sm text-[#17563e]">
                Example weather adjustment applied: Day 2 and Day 4 have been exchanged.
                </p>
            )}

          {message && (
            <p
              role="status"
              className="mt-4 rounded-lg bg-[#e2f5ed] p-4 text-sm text-[#17563e]"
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

          {saveError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800"
            >
              {saveError}
            </p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                label: 'Trip duration',
                value: `${itinerary.duration} days`,
              },
              {
                label: 'Total group budget',
                value: formatMoney(Number(itinerary.budget)),
              },
              {
                label: 'Planned activities',
                value: itinerary.days.reduce(
                  (total, day) => total + day.activities.length,
                  0,
                ),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white/95 p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {item.label}
                </p>

                <p className="mt-3 text-2xl font-bold">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div
            role="group"
            aria-label="Choose itinerary day"
            className="mt-6 flex gap-3 overflow-x-auto pb-3"
          >
            {itinerary.days.map((day) => (
              <button
                key={day.day}
                type="button"
                aria-pressed={activeDay.day === day.day}
                onClick={() => setSelectedDay(day.day)}
                className={`min-h-11 shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${
                  activeDay.day === day.day
                    ? 'bg-[#102d43] text-white'
                    : 'bg-white text-[#172d38]'
                }`}
              >
                Day {day.day}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <section
              aria-labelledby="day-heading"
              className="rounded-2xl bg-white/95 p-6 sm:p-8"
            >
              <h2
                id="day-heading"
                className="text-2xl font-bold"
              >
                Day {activeDay.day} — {activeDay.title}
              </h2>

              <ol className="mt-6 space-y-6">
                {activeDay.activities.map((activity, index) => (
                  <li
                    key={`${activeDay.day}-${index}`}
                    className="flex items-start gap-4"
                  >
                    <time className="shrink-0 rounded-lg bg-[#e2eeee] px-3 py-2 text-sm font-semibold text-[#175c70]">
                      {activity.time}
                    </time>

                    <p className="pt-1.5 leading-7">
                      {activity.title}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <aside className="rounded-2xl bg-[#edf3f3]/95 p-6">
              <h2 className="text-2xl font-bold">
                Budget Overview
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Illustrative allocation of your total group budget.
                These are planning allowances, not quoted prices.
              </p>

              <dl className="mt-5 space-y-4">
                {itinerary.budgetBreakdown.map((item) => (
                  <div
                    key={item.category}
                    className="flex flex-wrap justify-between gap-2 border-b border-[#b8cdcf] pb-3"
                  >
                    <dt>{item.category}</dt>

                    <dd className="font-semibold">
                      {formatMoney(item.amount)}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>

          {itinerary.inspirationNotes && (
            <section className="mt-6 rounded-2xl bg-white/95 p-6">
              <h2 className="text-xl font-bold">
                Your Inspiration Notes
              </h2>

              <p className="mt-3 whitespace-pre-wrap break-words leading-7">
                {itinerary.inspirationNotes}
              </p>
            </section>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to= {
                savedId
                ? `/weather?saved=${encodeURIComponent(savedId)}`
                : '/weather'
              }
              className="primary-button bg-[#247989]"
            >
              Weather & Navigation →
            </Link>

            <Link
              to={
                savedId
                 ?'/hotels?saved=${encodeURIComponent(savedId)}'
                 : '/hotels'
              }
              className="primary-button bg-[#247989]"
            >
              Explore Hotels →
            </Link>

            <Link
              to={
                savedId
                ? `/assistant?saved=${encodeURIComponent(savedId)}`
                : '/assistant'
            }
              className="secondary-button"
            >
              AI Travel Copilot →
            </Link>

            {!savedId && (
              <Link
                to="/plan/review"
                className="secondary-button"
              >
                Edit Trip Details
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}