const SAVED_TRIPS_KEY = 'travelgenie-saved-trips'

export function getSavedTrips() {
  const raw = localStorage.getItem(SAVED_TRIPS_KEY)

  if (!raw) return []

  const trips = JSON.parse(raw)

  if (!Array.isArray(trips)) {
    throw new Error('Saved trip data could not be read.')
  }

  return trips.filter(
    (trip) =>
      trip &&
      typeof trip.id === 'string' &&
      typeof trip.destination === 'string' &&
      Array.isArray(trip.days),
  )
}

export function saveTrip(itinerary) {
  const trips = getSavedTrips()

  // Update the same trip instead of duplicating it on every click.
  const existingTrip = trips.find(
    (trip) =>
      trip.destination.toLowerCase() ===
        itinerary.destination.toLowerCase() &&
      trip.departureDate === itinerary.departureDate &&
      trip.returnDate === itinerary.returnDate &&
      trip.travellers === itinerary.travellers,
  )

  const savedTrip = {
    ...itinerary,
    id: existingTrip?.id ?? crypto.randomUUID(),
    savedAt: new Date().toISOString(),
  }

  const nextTrips = [
    savedTrip,
    ...trips.filter((trip) => trip.id !== savedTrip.id),
  ]

  localStorage.setItem(
    SAVED_TRIPS_KEY,
    JSON.stringify(nextTrips),
  )

  return savedTrip
}