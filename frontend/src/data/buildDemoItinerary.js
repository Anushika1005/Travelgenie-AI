import { tripDays } from './tripHelpers'

const generalDays = [
  {
    title: 'Arrival & Local Discovery',
    activities: [
      {
        time: '09:00',
        title: 'Arrive and explore the neighbourhood',
      },
      {
        time: '12:30',
        title: 'Try a local lunch spot',
      },
      {
        time: '15:00',
        title: 'Enjoy a relaxed introduction to the destination',
      },
    ],
  },
  {
    title: 'Scenic Exploration',
    activities: [
      {
        time: '09:00',
        title: 'Plan a scenic outdoor experience',
      },
      {
        time: '12:30',
        title: 'Lunch and a rest break',
      },
      {
        time: '15:00',
        title: 'Explore a viewpoint or walking area',
      },
    ],
  },
  {
    title: 'Local Flavours & Experiences',
    activities: [
      {
        time: '09:00',
        title: 'Discover a local market',
      },
      {
        time: '12:30',
        title: 'Sample regional food',
      },
      {
        time: '15:00',
        title: 'Choose a cultural experience',
      },
    ],
  },
  {
    title: 'Culture & Indoor Discovery',
    activities: [
      {
        time: '09:00',
        title: 'Visit a museum or indoor cultural attraction',
      },
      {
        time: '12:30',
        title: 'Lunch at a nearby café',
      },
      {
        time: '15:00',
        title: 'Explore a gallery or heritage exhibition',
      },
    ],
  },
  {
    title: 'A Relaxed Finale',
    activities: [
      {
        time: '09:00',
        title: 'Revisit a favourite area',
      },
      {
        time: '12:30',
        title: 'Enjoy a farewell lunch',
      },
      {
        time: '15:00',
        title: 'Allow time for shopping and departure preparations',
      },
    ],
  },
]

const swissDays = [
  {
    title: 'Discover Lucerne',
    activities: [
      { time: '09:00', title: 'Chapel Bridge & Old Town' },
      { time: '12:30', title: 'Lunch by Lake Lucerne' },
      { time: '15:00', title: 'Scenic lake cruise' },
    ],
  },
  {
    title: 'Mountain Excursion',
    activities: [
      { time: '09:00', title: 'Sample mountain excursion' },
      { time: '12:30', title: 'Lunch with an alpine view' },
      { time: '15:00', title: 'Scenic viewpoint and photography' },
    ],
  },
  {
    title: 'Lakeside Discovery',
    activities: [
      { time: '09:00', title: 'Explore a lakeside walking route' },
      { time: '12:30', title: 'Lunch at a local café' },
      { time: '15:00', title: 'Relaxed sightseeing and photography' },
    ],
  },
  {
    title: 'Museum & City Tour',
    activities: [
      { time: '09:00', title: 'Visit a museum' },
      { time: '12:30', title: 'Lunch in the city' },
      { time: '15:00', title: 'Indoor cultural sightseeing' },
    ],
  },
  generalDays[4],
]

export function destinationImage(destination) {
  const value = destination.toLowerCase()

  if (value.includes('switzerland')) {
    return '/images/switzerland.png'
  }

  if (value.includes('paris') || value.includes('france')) {
    return '/images/paris.jpg'
  }

  if (
    value.includes('tokyo') ||
    value.includes('japan')
  ) {
    return '/images/tokyo.jpg'
  }

  if (value.includes('dubai')) {
    return '/images/dubai.jpg'
  }

  if (
    value.includes('bali') ||
    value.includes('indonesia')
  ) {
    return '/images/bali.jpg'
  }

  return '/images/explore-background.png'
}

export function buildDemoItinerary(trip) {
  const duration = tripDays(
    trip.departureDate,
    trip.returnDate,
  )

  const isSwitzerland = trip.destination
    .toLowerCase()
    .includes('switzerland')

  const templates = isSwitzerland ? swissDays : generalDays

  const days = Array.from({ length: duration }, (_, index) => {
    const template = templates[index % templates.length]

    return {
      day: index + 1,
      title:
        index < templates.length
          ? template.title
          : `Further Exploration · ${template.title}`,
      activities: template.activities.map((activity) => ({
        ...activity,
      })),
    }
  })

  const total = Math.round(Number(trip.budget))

  const accommodation = Math.floor(total * 0.4)
  const food = Math.floor(total * 0.2)
  const transport = Math.floor(total * 0.15)
  const activities = Math.floor(total * 0.15)

  const buffer =
    total -
    accommodation -
    food -
    transport -
    activities

  return {
    ...trip,
    interests: [...trip.interests],
    duration,
    image: destinationImage(trip.destination),
    days,
    budgetBreakdown: [
      { category: 'Accommodation', amount: accommodation },
      { category: 'Food', amount: food },
      { category: 'Transport', amount: transport },
      { category: 'Activities', amount: activities },
      { category: 'Buffer', amount: buffer },
    ],
    isDemo: true,
  }
}

export function formatMoney(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}