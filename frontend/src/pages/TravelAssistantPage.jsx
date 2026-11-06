import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Link,
  useSearchParams,
} from 'react-router-dom'

import { useTrip } from '../context/useTrip'
import { buildDemoItinerary } from '../data/buildDemoItinerary'
import {
  validateDates,
  validateDestination,
  validatePreferences,
} from '../data/tripHelpers'
import { getSavedTrips } from '../services/tripStorage'
import { getWorkingItinerary } from '../services/itinerarySession'
import { getDemoReply } from '../services/demoChat'

function ChatPanel({ itinerary, tripQuery }) {
  const [selectedDay, setSelectedDay] = useState(1)
  const [input, setInput] = useState('')

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        `Hello! Let’s explore your ${itinerary.destination} trip. ` +
        'Ask about a day, your budget, hotels or the weather demo.',
    },
  ])

  const conversationRef = useRef(null)

  const activeDay = itinerary.days.find(
    (day) => day.day === selectedDay,
  ) ?? itinerary.days[0]

  useEffect(() => {
    const container = conversationRef.current

    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages])

  function sendMessage(value) {
    const text = value.trim().slice(0, 500)

    if (!text) return

    const reply = getDemoReply(text, itinerary)

    setMessages((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        role: 'user',
        text,
      },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        ...reply,
      },
    ])

    setInput('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <main className="map-background min-h-[calc(100svh-80px)] px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-2xl bg-[#faf7ef]/90 p-6">
          <p className="text-xs font-bold tracking-widest text-[#247989]">
            YOUR TRAVEL COMPANION
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            {itinerary.duration} Days in {itinerary.destination}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            View your itinerary alongside the TravelGenie Copilot.
          </p>
        </header>

        <div className="grid min-w-0 gap-6 lg:grid-cols-[1.15fr_1fr]">
          <section className="min-w-0 rounded-2xl border border-[#c8bea9] bg-white/95 p-5 sm:p-7">
            <h2 className="text-2xl font-bold">
              Your Itinerary
            </h2>

            {itinerary.weatherAdjusted && (
              <p className="mt-4 rounded-lg bg-[#e2f5ed] p-3 text-sm text-[#17563e]">
                The accepted weather-demo changes are included.
              </p>
            )}

            <div
              role="group"
              aria-label="Choose itinerary day"
              className="mt-5 flex gap-2 overflow-x-auto pb-3"
            >
              {itinerary.days.map((day) => (
                <button
                  key={day.day}
                  type="button"
                  aria-pressed={selectedDay === day.day}
                  onClick={() => setSelectedDay(day.day)}
                  className={`min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                    selectedDay === day.day
                      ? 'bg-[#102d43] text-white'
                      : 'bg-[#edf3f3] text-[#172d38]'
                  }`}
                >
                  Day {day.day}
                </button>
              ))}
            </div>

            <h3 className="mt-6 text-2xl font-bold">
              Day {activeDay.day} — {activeDay.title}
            </h3>

            <ol className="mt-7 space-y-7">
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

            <Link
              to={`/itinerary${tripQuery}`}
              className="secondary-button mt-8"
            >
              ← Full Itinerary
            </Link>
          </section>

          <section
            aria-labelledby="copilot-heading"
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#b9c8ca] bg-[#e8eeee]/95 shadow-sm"
          >
            <header className="border-b border-[#c1d1d3] px-5 py-5">
              <h2
                id="copilot-heading"
                className="text-2xl font-bold"
              >
                TravelGenie AI Assistant
              </h2>

              <p className="mt-2 text-xs leading-5 text-[#36575e]">
                SCRIPTED FRONTEND DEMO · NOT LIVE AI
              </p>
            </header>

            <div
              ref={conversationRef}
              role="log"
              aria-label="Travel assistant conversation"
              aria-live="polite"
              aria-relevant="additions"
              tabIndex={0}
              className="h-[380px] space-y-4 overflow-y-auto p-5 sm:h-[440px]"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === 'user'
                      ? 'justify-end'
                      : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                      message.role === 'user'
                        ? 'bg-[#102d43] text-white'
                        : 'border border-[#c1d1d3] bg-white text-[#172d38]'
                    }`}
                  >
                    <p className="mb-1 text-xs font-bold opacity-75">
                      {message.role === 'user'
                        ? 'You'
                        : 'TravelGenie Demo'}
                    </p>

                    <p className="whitespace-pre-wrap break-words">
                      {message.text}
                    </p>

                    {message.action && (
                      <Link
                        to={`${message.action.path}${tripQuery}`}
                        className="mt-3 inline-flex min-h-11 items-center font-semibold text-[#175c70] underline underline-offset-4"
                      >
                        {message.action.label} →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div
              aria-label="Suggested questions"
              className="flex flex-wrap gap-2 px-5 pb-4"
            >
              {[
                'Show Day 1',
                'Explain my budget',
                'Find hotels',
                'Weather advisory',
              ].map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendMessage(question)}
                  className="min-h-11 rounded-full border border-[#b3c8cb] bg-white px-3 py-2 text-xs font-semibold hover:bg-[#f4f8f8]"
                >
                  {question}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-auto border-t border-[#c1d1d3] bg-white/75 p-4"
            >
              <label
                htmlFor="assistant-message"
                className="mb-2 block text-sm font-semibold"
              >
                Ask about your trip
              </label>

              <div className="flex items-end gap-3">
                <textarea
                  id="assistant-message"
                  rows={2}
                  maxLength={500}
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value)
                  }
                  placeholder="For example: Show Day 2"
                  className="min-w-0 flex-1 resize-y rounded-xl border border-[#b3c8cb] bg-white px-4 py-3 text-base focus:outline-2 focus:outline-[#247989]"
                />

                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="primary-button disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send
                </button>
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-600">
                Messages stay in memory and clear when you leave
                this screen. No messages are sent to an AI service.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  )
}

export default function TravelAssistantPage() {
  const { trip } = useTrip()
  const [searchParams] = useSearchParams()

  const savedId = searchParams.get('saved')

  const result = useMemo(() => {
    try {
      let base

      if (savedId) {
        base = getSavedTrips().find(
          (item) => item.id === savedId,
        )

        if (!base) {
          return {
            itinerary: null,
            error: 'This saved trip could not be found.',
          }
        }
      } else {
        const error =
          validateDestination(trip) ||
          validateDates(trip) ||
          validatePreferences(trip)

        if (error) {
          return { itinerary: null, error }
        }

        base = buildDemoItinerary(trip)
      }

      const itinerary = getWorkingItinerary(base)

      if (!itinerary.days.length) {
        return {
          itinerary: null,
          error: 'This trip has no itinerary days.',
        }
      }

      return { itinerary, error: '' }
    } catch {
      return {
        itinerary: null,
        error: 'Your itinerary could not be loaded.',
      }
    }
  }, [savedId, trip])

  if (!result.itinerary) {
    return (
      <main className="map-background flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-12">
        <section className="w-full max-w-xl rounded-2xl bg-white/95 p-8">
          <h1 className="text-3xl font-bold">
            Open a trip first
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {result.error}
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

  const tripQuery = savedId
    ? `?saved=${encodeURIComponent(savedId)}`
    : ''

  return (
    <ChatPanel
      key={JSON.stringify(result.itinerary)}
      itinerary={result.itinerary}
      tripQuery={tripQuery}
    />
  )
}