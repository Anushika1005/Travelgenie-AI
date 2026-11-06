export function todayLocal() {
  const today = new Date()

  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function dateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return NaN
  }

  const [year, month, day] = value.split('-').map(Number)
  const timestamp = Date.UTC(year, month - 1, day)

  return new Date(timestamp).toISOString().slice(0, 10) === value
    ? timestamp
    : NaN
}

export function tripDays(departure, returning) {
  const start = dateValue(departure)
  const end = dateValue(returning)

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return 0
  }

  // Both departure day and return day count as trip days.
  return Math.round((end - start) / 86400000) + 1
}

export function formatTripDate(value) {
  const timestamp = dateValue(value)

  if (!Number.isFinite(timestamp)) {
    return 'Not selected'
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(timestamp))
}

export function validateDestination(trip) {
  return trip.destination.trim().length >= 2
    ? ''
    : 'Please enter a destination with at least 2 characters.'
}

export function validateDates(trip) {
  if (!tripDays(trip.departureDate, trip.returnDate)) {
    return 'Select valid dates. The return date cannot precede departure.'
  }

  if (trip.departureDate < todayLocal()) {
    return 'Please choose today or a future departure date.'
  }

  if (
    !Number.isInteger(trip.travellers) ||
    trip.travellers < 1 ||
    trip.travellers > 20
  ) {
    return 'Please select between 1 and 20 travellers.'
  }

  return ''
}

export function validatePreferences(trip) {
  const budget = Number(trip.budget)

  if (!Number.isFinite(budget) || budget <= 0) {
    return 'Please enter a total trip budget greater than ₹0.'
  }

  if (trip.interests.length === 0) {
    return 'Please select at least one interest.'
  }

  return ''
}