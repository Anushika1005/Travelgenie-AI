import { useEffect, useState } from 'react'
import { TripContext } from './tripState'

const STORAGE_KEY = 'travelgenie-trip-draft'

const initialTrip = {
  destination: '',
  departureDate: '',
  returnDate: '',
  travellers: 2,
  travelStyle: 'Balanced',
  budgetLevel: 'Comfortable',
  budget: '',
  interests: [],
  inspirationNotes: '',
}

function readSavedTrip() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))

    if (!saved || typeof saved !== 'object') {
      return { ...initialTrip }
    }

    return {
      destination:
        typeof saved.destination === 'string'
          ? saved.destination
          : '',
      departureDate:
        typeof saved.departureDate === 'string'
          ? saved.departureDate
          : '',
      returnDate:
        typeof saved.returnDate === 'string'
          ? saved.returnDate
          : '',
      travellers:
        Number.isInteger(saved.travellers) &&
        saved.travellers >= 1 &&
        saved.travellers <= 20
          ? saved.travellers
          : 2,
      travelStyle: ['Relaxed', 'Balanced', 'Adventure'].includes(
        saved.travelStyle,
      )
        ? saved.travelStyle
        : 'Balanced',
      budgetLevel: [
        'Budget-friendly',
        'Comfortable',
        'Luxury',
      ].includes(saved.budgetLevel)
        ? saved.budgetLevel
        : 'Comfortable',
      budget:
        typeof saved.budget === 'string' ? saved.budget : '',
      interests: Array.isArray(saved.interests)
        ? saved.interests.filter((item) =>
            [
              'Nature',
              'Food',
              'Culture',
              'History',
              'Photography',
              'Shopping',
            ].includes(item),
          )
        : [],
      inspirationNotes:
        typeof saved.inspirationNotes === 'string'
          ? saved.inspirationNotes
          : '',
    }
  } catch {
    return { ...initialTrip }
  }
}

export function TripProvider({ children }) {
  const [trip, setTrip] = useState(readSavedTrip)

  // File objects stay in memory; they are not stored in sessionStorage.
  const [inspirationFile, setInspirationFile] = useState(null)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trip))
    } catch {
      // The planner still works when browser storage is unavailable.
    }
  }, [trip])

  function updateTrip(changes) {
    setTrip((previous) => ({
      ...previous,
      ...changes,
    }))
  }

  function toggleInterest(interest) {
    setTrip((previous) => ({
      ...previous,
      interests: previous.interests.includes(interest)
        ? previous.interests.filter((item) => item !== interest)
        : [...previous.interests, interest],
    }))
  }

  return (
    <TripContext.Provider
      value={{
        trip,
        updateTrip,
        toggleInterest,
        inspirationFile,
        setInspirationFile,
      }}
    >
      {children}
    </TripContext.Provider>
  )
}

// export function useTrip() {
//   const context = useContext(TripContext)

//   if (!context) {
//     throw new Error('useTrip must be used inside TripProvider')
//   }

//   return context
// }