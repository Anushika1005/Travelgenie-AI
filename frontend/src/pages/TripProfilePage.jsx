import { useState } from 'react'
import { Link } from 'react-router-dom'

import { getSavedTrips } from '../services/tripStorage'
import { formatTripDate, todayLocal } from '../data/tripHelpers'
import { formatMoney } from '../data/buildDemoItinerary'

function loadTrips() {
  try {
    return {
      trips: getSavedTrips(),
      error: '',
    }
  } catch {
    return {
      trips: [],
      error: 'Saved trips could not be loaded from this browser.',
    }
  }
}

export default function TripProfilePage() {
  const [{ trips, error }] = useState(loadTrips)

  const upcomingTrips = trips.filter(
    (trip) => trip.departureDate >= todayLocal(),
  ).length

  const destinationCount = new Set(
    trips.map((trip) => trip.destination.trim().toLowerCase()),
  ).size

  return (
    <main className="map-background min-h-[calc(100svh-80px)] px-5 py-10 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-2xl bg-[#faf7ef]/85 p-6 sm:p-8">
          <p className="text-xs font-bold tracking-widest text-[#247989]">
            MY TRAVEL SPACE
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            Every journey, beautifully organized.
          </h1>

          <p className="mt-4 leading-7">
            Your saved itineraries, upcoming adventures and favourite
            destinations.
          </p>

          <p className="mt-3 text-sm text-slate-600">
            Demo trips are stored in this browser, without an online
            account.
          </p>
        </header>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg bg-red-50 p-4 text-red-800"
          >
            {error}
          </p>
        )}

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            ['Saved Trips', trips.length],
            ['Upcoming Trips', upcomingTrips],
            ['Destinations', destinationCount],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-[#c8bea9] bg-white/95 p-6"
            >
              <p className="text-3xl font-bold">
                {String(value).padStart(2, '0')}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                {label}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-9">
          <h2 className="rounded-lg bg-[#faf7ef]/85 p-4 text-2xl font-bold">
            Saved Itineraries
          </h2>

          {!error && trips.length === 0 && (
            <div className="mt-5 rounded-2xl bg-white/95 p-8">
              <h3 className="text-2xl font-bold">
                Your first adventure starts here.
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                Create an itinerary and click Save Trip. It will
                appear here.
              </p>

              <Link
                to="/plan/destination"
                className="primary-button mt-6"
              >
                Plan a Trip
              </Link>
            </div>
          )}

          <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {trips.map((trip) => (
              <article
                key={trip.id}
                className="overflow-hidden rounded-2xl border border-white/70 bg-white/95 p-3 shadow-sm"
              >
                <img
                  src={trip.image}
                  alt={`${trip.destination} travel illustration`}
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />

                <div className="p-3">
                  <h3 className="break-words text-2xl font-bold">
                    {trip.destination}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {trip.duration} days · {trip.travellers}{' '}
                    travellers
                  </p>

                  <p className="mt-2 text-sm text-slate-600">
                    {formatTripDate(trip.departureDate)}
                  </p>

                  <p className="mt-3 font-semibold">
                    {formatMoney(Number(trip.budget))} group budget
                  </p>

                  <Link
                    to={`/itinerary?saved=${encodeURIComponent(
                      trip.id,
                    )}`}
                    className="primary-button mt-5 w-full"
                  >
                    Open Itinerary
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}