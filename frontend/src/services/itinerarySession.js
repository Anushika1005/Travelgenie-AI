function itineraryKey(itinerary) {
  const identity = {
    id: itinerary.id ?? 'draft',
    destination: itinerary.destination,
    departureDate: itinerary.departureDate,
    returnDate: itinerary.returnDate,
    travellers: itinerary.travellers,
    budget: itinerary.budget,
    budgetLevel: itinerary.budgetLevel,
    travelStyle: itinerary.travelStyle,
    interests: itinerary.interests,
    inspirationNotes: itinerary.inspirationNotes,
  }

  return `travelgenie-working-plan:${JSON.stringify(identity)}`
}

export function getWorkingItinerary(base) {
  try {
    const stored = sessionStorage.getItem(itineraryKey(base))

    if (!stored) return base

    const working = JSON.parse(stored)

    const validDays =
      Array.isArray(working?.days) &&
      working.days.length === base.days.length &&
      working.days.every(
        (day, index) =>
          day.day === index + 1 &&
          typeof day.title === 'string' &&
          Array.isArray(day.activities) &&
          day.activities.every(
            (activity) =>
              typeof activity.time === 'string' &&
              typeof activity.title === 'string',
          ),
      )

    if (!validDays) return base

    return {
      ...base,
      days: working.days,
      weatherAdjusted: working.weatherAdjusted === true,
    }
  } catch {
    return base
  }
}

export function applyWeatherSwap(base) {
  const current = getWorkingItinerary(base)

  if (current.weatherAdjusted) return current

  if (current.days.length < 4) {
    throw new Error('This example requires at least four trip days.')
  }

  const days = current.days.map((day) => ({
    ...day,
    activities: day.activities.map((activity) => ({
      ...activity,
    })),
  }))

  const originalDayTwo = days[1]
  const originalDayFour = days[3]

  days[1] = {
    ...originalDayFour,
    day: 2,
  }

  days[3] = {
    ...originalDayTwo,
    day: 4,
  }

  const updated = {
    ...current,
    days,
    weatherAdjusted: true,
  }

  // Store successfully before reporting that the change was applied.
  sessionStorage.setItem(
    itineraryKey(base),
    JSON.stringify({
      days: updated.days,
      weatherAdjusted: true,
    }),
  )

  return updated
}