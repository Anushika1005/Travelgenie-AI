import { useMemo, useState } from 'react'
import {
  Link,
  useParams,
  useSearchParams,
} from 'react-router-dom'

import HotelBudget from '../components/HotelBudget'

import { useTrip } from '../context/useTrip'
import { hotels } from '../data/hotels'
import { formatMoney } from '../data/buildDemoItinerary'
import {
  formatTripDate,
  tripDays,
  validateDates,
  validateDestination,
  validatePreferences,
} from '../data/tripHelpers'
import { getSavedTrips } from '../services/tripStorage'

const panelClass =
  'rounded-2xl border border-white/60 bg-white/95 p-6 shadow-sm sm:p-8'

export default function HotelsPage() {
  const { trip: draft } = useTrip()
  const { hotelId } = useParams()
  const [searchParams] = useSearchParams()

  const savedId = searchParams.get('saved')

  const [showAll, setShowAll] = useState(false)
  const [sortOrder, setSortOrder] = useState('lowest')

  const savedResult = useMemo(() => {
    if (!savedId) return { trip: null, error: '' }

    try {
      const savedTrip = getSavedTrips().find(
        (item) => item.id === savedId,
      )

      return {
        trip: savedTrip ?? null,
        error: savedTrip
          ? ''
          : 'This saved trip could not be found.',
      }
    } catch {
      return {
        trip: null,
        error: 'The saved trip could not be loaded.',
      }
    }
  }, [savedId])

  const trip = savedId ? savedResult.trip : draft

  const draftError = savedId
    ? ''
    : validateDestination(draft) ||
      validateDates(draft) ||
      validatePreferences(draft)

  const duration = trip
    ? tripDays(trip.departureDate, trip.returnDate)
    : 0

  const validTrip =
    trip &&
    duration > 0 &&
    Number(trip.budget) > 0 &&
    Number.isInteger(trip.travellers) &&
    trip.travellers > 0

  // Preserve the saved-trip selection when navigating between screens.
  const tripQuery = savedId
    ? `?saved=${encodeURIComponent(savedId)}`
    : ''

  if (savedResult.error || draftError || !validTrip) {
    return (
      <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12">
        <section className={`${panelClass} w-full max-w-xl`}>
          <h1 className="text-3xl font-bold">
            Trip details needed
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {savedResult.error ||
              draftError ||
              'Complete your trip details before exploring hotels.'}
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

  const nights = Math.max(0, duration - 1)
  const rooms = Math.ceil(trip.travellers / 2)
  const accommodationBudget = Math.floor(
    Math.round(Number(trip.budget)) * 0.4,
  )

  const destination = trip.destination.trim().toLowerCase()

  // This first catalogue supports Lucerne/Switzerland only.
  const supportedDestination = [
    'switzerland',
    'lucerne',
    'luzern',
    'lucerne, switzerland',
    'luzern, switzerland',
  ].includes(destination)

  const availableHotels = supportedDestination ? hotels : []

  const pricedHotels = availableHotels.map((hotel) => {
    const estimatedTotal =
      hotel.demoNightlyRate * nights * rooms

    return {
      ...hotel,
      estimatedTotal,
      withinBudget: estimatedTotal <= accommodationBudget,
    }
  })

  const matchingHotels = pricedHotels
    .filter((hotel) => showAll || hotel.withinBudget)
    .sort((first, second) =>
      sortOrder === 'lowest'
        ? first.estimatedTotal - second.estimatedTotal
        : second.estimatedTotal - first.estimatedTotal,
    )

  const selectedHotel = hotelId
    ? pricedHotels.find((hotel) => hotel.id === hotelId)
    : null

//   function HotelBudget({ hotel }) {
//     return (
//       <>
//         <p className="text-lg font-bold">
//           Sample {formatMoney(hotel.demoNightlyRate)}
//         </p>

//         <p className="mt-1 text-sm text-slate-600">
//           Per room, per night
//         </p>

//         <p className="mt-4 font-semibold">
//           Sample stay total: {formatMoney(hotel.estimatedTotal)}
//         </p>

//         <p className="mt-2 text-sm leading-6 text-slate-600">
//           {nights} nights × {rooms}{' '}
//           {rooms === 1 ? 'room' : 'rooms'} ×{' '}
//           {formatMoney(hotel.demoNightlyRate)}
//         </p>

//         <span
//           className={`mt-4 inline-block rounded-full px-3 py-2 text-xs font-semibold ${
//             hotel.withinBudget
//               ? 'bg-[#dff0e5] text-[#21583a]'
//               : 'bg-[#fff0d5] text-[#75500c]'
//           }`}
//         >
//           {hotel.withinBudget
//             ? 'Within sample accommodation allowance'
//             : 'Above sample accommodation allowance'}
//         </span>
//       </>
//     )
//   }

  return (
    <main className="map-background min-h-[calc(100svh-80px)] px-5 py-10 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-2xl bg-[#faf7ef]/85 p-6 sm:p-8">
          <p className="text-xs font-bold tracking-widest text-[#247989]">
            BUDGET-BASED HOTEL RECOMMENDATIONS
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            {hotelId
              ? selectedHotel?.name || 'Hotel unavailable'
              : 'Find a stay that fits your journey.'}
          </h1>

          <p className="mt-4 leading-7 text-[#374c51]">
            Explore hotel information, then visit the official website
            for booking.
          </p>
        </header>

        <section
          aria-label="Your stay details"
          className="mt-6 grid gap-4 rounded-2xl bg-white/95 p-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <p className="text-xs font-bold uppercase text-[#36575e]">
              Destination
            </p>

            <p className="mt-2 break-words font-semibold">
              {trip.destination}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-[#36575e]">
              Dates
            </p>

            <p className="mt-2 text-sm leading-6">
              {formatTripDate(trip.departureDate)}
              <br />
              to {formatTripDate(trip.returnDate)}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-[#36575e]">
              Stay assumption
            </p>

            <p className="mt-2 text-sm leading-6">
              {trip.travellers} travellers · {rooms} rooms
              <br />
              {nights} overnight stays
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-[#36575e]">
              Accommodation allowance
            </p>

            <p className="mt-2 font-semibold">
              {formatMoney(accommodationBudget)}
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              40% of your total group budget
            </p>
          </div>
        </section>

        <p className="mt-5 rounded-xl bg-[#fff6dd]/95 p-4 text-sm leading-6">
          Demonstration only: INR prices are invented test values,
          not hotel quotes. Availability, taxes, room capacity and
          booking conditions are not connected to providers. Dates
          and traveller details are not sent to the hotel websites.
        </p>

        {nights === 0 ? (
          <section className={`${panelClass} mt-6`}>
            <h2 className="text-2xl font-bold">
              No overnight stay selected
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Your departure and return dates are the same. Hotel
              recommendations require at least one night.
            </p>

            {!savedId && (
              <Link
                to="/plan/dates"
                className="primary-button mt-6"
              >
                Edit Travel Dates
              </Link>
            )}
          </section>
        ) : !supportedDestination ? (
          <section className={`${panelClass} mt-6`}>
            <h2 className="text-2xl font-bold">
              No demo hotels for this destination yet
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              This initial catalogue contains Lucerne hotels for the
              Switzerland demonstration. We’ll extend destination
              coverage when hotel data is connected.
            </p>
          </section>
        ) : hotelId ? (
          selectedHotel ? (
            <section className={`${panelClass} mt-6`}>
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-[#247989]">
                    {selectedHotel.city}, {selectedHotel.country}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold">
                    {selectedHotel.name}
                  </h2>

                  <p className="mt-5 leading-7 text-slate-600">
                    {selectedHotel.description}
                  </p>

                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    Confirm your dates, guest count, room type,
                    cancellation policy and final price on the hotel
                    website.
                  </p>

                  <a
                    href={selectedHotel.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-button mt-7"
                  >
                    Visit Official Website ↗
                  </a>

                  <p className="mt-3 text-xs leading-6 text-slate-600">
                    Opens a new tab. TravelGenie AI does not process
                    bookings or payments.
                  </p>
                </div>

                <div className="rounded-xl bg-[#edf3f3] p-6">
                  <h3 className="mb-5 text-xl font-bold">
                    Illustrative Cost Summary
                  </h3>

                  <HotelBudget
                   hotel={selectedHotel}
                   nights={nights}
                   rooms={rooms}
                   />

                  <p className="mt-5 text-sm leading-6 text-slate-600">
                    Allowance: {formatMoney(accommodationBudget)}
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <section className={`${panelClass} mt-6`}>
              <h2 className="text-2xl font-bold">
                Hotel not found
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                This hotel is not in the demonstration catalogue.
              </p>
            </section>
          )
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-xl bg-white/95 p-5">
              <label className="flex items-center gap-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={showAll}
                  onChange={(event) =>
                    setShowAll(event.target.checked)
                  }
                  className="size-5 accent-[#247989]"
                />
                Include hotels above my allowance
              </label>

              <div>
                <label
                  htmlFor="hotel-sort"
                  className="mr-3 text-sm font-semibold"
                >
                  Sort
                </label>

                <select
                  id="hotel-sort"
                  value={sortOrder}
                  onChange={(event) =>
                    setSortOrder(event.target.value)
                  }
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="lowest">
                    Lowest sample total first
                  </option>

                  <option value="highest">
                    Highest sample total first
                  </option>
                </select>
              </div>
            </div>

            <p role="status" className="mt-5 rounded-lg bg-white/90 p-3 text-sm">
              {matchingHotels.length}{' '}
              {matchingHotels.length === 1 ? 'hotel' : 'hotels'} shown
            </p>

            {matchingHotels.length === 0 && (
              <section className={`${panelClass} mt-5`}>
                <h2 className="text-2xl font-bold">
                  No sample hotels within this allowance
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  View all demo hotels to compare their sample costs.
                  This does not mean real hotels are unavailable.
                </p>

                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="primary-button mt-6"
                >
                  Show All Demo Hotels
                </button>
              </section>
            )}

            <div className="mt-5 space-y-5">
              {matchingHotels.map((hotel) => (
                <article
                  key={hotel.id}
                  className={panelClass}
                >
                  <div className="grid gap-6 lg:grid-cols-[1fr_1fr_auto] lg:items-center">
                    <div>
                      <h2 className="text-2xl font-bold">
                        {hotel.name}
                      </h2>

                      <p className="mt-3 text-sm text-slate-600">
                        {hotel.city}, {hotel.country}
                      </p>
                    </div>

                    <div>
                      <HotelBudget 
                      hotel={hotel} 
                      nights={nights}
                      rooms={rooms} 
                      />
                    </div>

                    <Link
                      to={`/hotels/${hotel.id}${tripQuery}`}
                      className="primary-button"
                    >
                      View Details →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <div className="mt-8 flex flex-wrap gap-4">
          {hotelId && (
            <Link
              to={`/hotels${tripQuery}`}
              className="secondary-button"
            >
              ← Hotel Recommendations
            </Link>
          )}

          <Link
            to={`/itinerary${tripQuery}`}
            className="secondary-button"
          >
            Back to Itinerary
          </Link>
        </div>
      </div>
    </main>
  )
}