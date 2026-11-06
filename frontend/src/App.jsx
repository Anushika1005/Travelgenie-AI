import { useEffect } from 'react'
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import LandingPage from './pages/LandingPage'
import PendingPage from './pages/PendingPage'
import AuthPage from './pages/AuthPage'
import AuthSuccessPage from './pages/AuthSuccessPage'
import TripPlannerPage from './pages/TripPlannerPage'
import ItineraryPage from './pages/ItineraryPage'
import TripProfilePage from './pages/TripProfilePage'
import HotelsPage from './pages/HotelsPage'
import TravelUpdatesPage from './pages/TravelUpdatesPage'
import TravelAssistantPage from './pages/TravelAssistantPage'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (pathname === '/' && hash) {
      const frame = requestAnimationFrame(() => {
        const section = document.getElementById(hash.slice(1))

        section?.scrollIntoView({
          block: 'start',
        })
      })

      return () => cancelAnimationFrame(frame)
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname, hash])

  return null
}

const pendingRoutes = [ ]

function AppContent() {
  return (
    <>
      <ScrollManager />
      <Navbar />

      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/login"
          element={<AuthPage key="login" mode="login" />}
        />

        <Route
          path="/signup"
          element={<AuthPage key="signup" mode="signup" />}
        />

        <Route
          path="/login-success"
          element={<AuthSuccessPage mode="login" />}
        />

        <Route
          path="/signup-success"
          element={<AuthSuccessPage mode="signup" />}
        />

        <Route
          path="/plan/destination"
          element={
          <TripPlannerPage key="destination" step="destination" /> }
          />

        <Route
          path="/plan/dates"
          element={<TripPlannerPage key="dates" step="dates" />}
        />
        
        <Route
          path="/plan/preferences"
          element={
            <TripPlannerPage key="preferences" step="preferences" />
          }
        />
        
        <Route
          path="/plan/inspiration"
          element={
            <TripPlannerPage key="inspiration" step="inspiration" />
          }
        />
        
        <Route
          path="/plan/review"
          element={<TripPlannerPage key="review" step="review" />}
        />
        <Route
          path="/itinerary"
          element={<ItineraryPage />}
        />

        <Route
          path="/profile"
          element={<TripProfilePage />}
        />

        <Route 
         path="/hotels" 
         element={<HotelsPage />}
        />

        <Route
          path="/hotels/:hotelId"
          element={<HotelsPage />}
        />
        
        <Route
          path="/weather"
          element={
           <TravelUpdatesPage key="weather" mode="weather" />
         }
        />

        <Route
          path="/suggestions"
          element={
            <TravelUpdatesPage
              key="suggestions"
              mode="suggestions"
            />
          }
        />
        
        <Route
          path="/itinerary/updated"
          element={
            <TravelUpdatesPage key="updated" mode="updated" />
          }
        />

        <Route 
          path="/assistant"
          element={<TravelAssistantPage />}
        />

        {pendingRoutes.map(([path, title]) => (
          <Route
            key={path}
            path={path}
            element={<PendingPage title={title} />}
          />
        ))}

        <Route
          path="*"
          element={<PendingPage title="Page not found" />}
        />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}