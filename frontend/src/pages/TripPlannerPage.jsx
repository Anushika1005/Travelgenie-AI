import { useEffect, useState } from 'react'
import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import { useTrip } from '../context/useTrip'
import {
  formatTripDate,
  todayLocal,
  tripDays,
  validateDates,
  validateDestination,
  validatePreferences,
} from '../data/tripHelpers'

const inputClass =
  'mt-2 min-h-12 w-full rounded-lg border border-[#c8bea9] ' +
  'bg-white px-4 py-3 text-[#172d38] ' +
  'focus:outline-2 focus:outline-[#247989]'

const panelClass =
  'rounded-2xl border border-white/50 bg-[#cab98e]/55 ' +
  'p-6 shadow-sm backdrop-blur-sm sm:p-8'

const screens = {
  destination: {
    label: 'STEP 01 OF 04',
    title: 'Where will your next story begin?',
    subtitle:
      "Tell us your destination. We'll shape the journey around you.",
    progress: 25,
  },
  dates: {
    label: 'STEP 02 OF 04',
    title: 'When will the adventure begin?',
    subtitle:
      'Choose your dates and travelling companions — we will take care of the planning.',
    progress: 50,
  },
  preferences: {
    label: 'STEP 03 OF 04',
    title: 'Make this journey yours.',
    subtitle:
      'Choose your travel style, budget and what you love to explore.',
    progress: 75,
  },
  inspiration: {
    label: 'OPTIONAL · VISUAL INSPIRATION',
    title: 'Show us your dream journey.',
    subtitle:
      'Upload an inspiration photo or moodboard and tell us what you love about it.',
    progress: 75,
  },
  review: {
    label: 'STEP 04 OF 04',
    title: 'Your journey, your way.',
    subtitle:
      'Review your choices before creating your personalized itinerary.',
    progress: 100,
  },
}

function ChoiceButton({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-5 py-2 text-sm font-semibold ${
        selected
          ? 'border-[#102d43] bg-[#102d43] text-white'
          : 'border-[#c8bea9] bg-white text-[#172d38] hover:bg-[#f6f2e8]'
      }`}
    >
      {children}
    </button>
  )
}

function ReviewItem({ label, children, to }) {
  return (
    <div className="border-b border-[#887956]/25 py-4 last:border-0">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-xs font-bold tracking-widest text-[#36575e]">
          {label}
        </dt>

        <Link
          to={to}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#175c70] underline underline-offset-4"
        >
          Edit
        </Link>
      </div>

      <dd className="mt-1 break-words text-lg font-medium">
        {children}
      </dd>
    </div>
  )
}

export default function TripPlannerPage({ step }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const {
    trip,
    updateTrip,
    toggleInterest,
    inspirationFile,
    setInspirationFile,
  } = useTrip()

  const [error, setError] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [dragActive, setDragActive] = useState(false)

  const screen = screens[step]
  const selectedDestination = searchParams.get('destination')

  useEffect(() => {
    if (step === 'destination' && selectedDestination) {
      updateTrip({
        destination: selectedDestination.slice(0, 120),
      })
    }
    // Apply an Explore-card selection when its URL changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selectedDestination])

  useEffect(() => {
    if (!inspirationFile) {
      setPreviewUrl('')
      return
    }

    const url = URL.createObjectURL(inspirationFile)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [inspirationFile])

  const destinationError = validateDestination(trip)
  const datesError = validateDates(trip)
  const preferencesError = validatePreferences(trip)

  const missingSteps = [
    {
      message: destinationError,
      to: '/plan/destination',
      label: 'Complete destination',
    },
    {
      message: datesError,
      to: '/plan/dates',
      label: 'Complete dates and travellers',
    },
    {
      message: preferencesError,
      to: '/plan/preferences',
      label: 'Complete budget and preferences',
    },
  ].filter((item) => item.message)

  function next(event) {
    event.preventDefault()
    setError('')

    if (step === 'destination') {
      if (destinationError) {
        setError(destinationError)
        return
      }

      navigate('/plan/dates')
    }

    if (step === 'dates') {
      if (datesError) {
        setError(datesError)
        return
      }

      navigate('/plan/preferences')
    }

    if (step === 'preferences') {
      if (preferencesError) {
        setError(preferencesError)
        return
      }

      navigate('/plan/inspiration')
    }

    if (step === 'inspiration') {
      navigate('/plan/review')
    }
  }

  function acceptFile(file) {
    if (!file) return

    setError('')

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please choose a JPG, PNG, or WebP image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Please choose an image smaller than 5 MB.')
      return
    }

    setInspirationFile(file)
  }

  function openItinerary() {
    if (missingSteps.length > 0) {
      setError('Please complete the highlighted details first.')
      return
    }

    // The itinerary screen will consume this shared draft next.
    // This action does not call an AI service.
    navigate('/itinerary')
  }

  const backPath = {
    destination: '/#overview',
    dates: '/plan/destination',
    preferences: '/plan/dates',
    inspiration: '/plan/preferences',
    review: '/plan/inspiration',
  }[step]

  return (
    <main className="map-background min-h-[calc(100svh-80px)] px-5 py-10 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-xl bg-[#faf7ef]/75 p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[0.18em] text-[#247989]">
            {screen.label}
          </p>

          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">
            {screen.title}
          </h1>

          <p className="mt-4 max-w-3xl leading-7 text-[#374c51]">
            {screen.subtitle}
          </p>
        </header>

        <div
          role="progressbar"
          aria-label="Trip planning progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={screen.progress}
          className="my-7 h-1.5 overflow-hidden rounded-full bg-white/80"
        >
          <div
            className="h-full rounded-full bg-[#247989]"
            style={{ width: `${screen.progress}%` }}
          />
        </div>

        <form onSubmit={next}>
          {step === 'destination' && (
            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <section className={panelClass}>
                <label
                  htmlFor="destination"
                  className="block font-semibold"
                >
                  Your destination
                </label>

                <input
                  id="destination"
                  type="text"
                  value={trip.destination}
                  onChange={(event) => {
                    updateTrip({ destination: event.target.value })
                    setError('')
                  }}
                  placeholder="Search city or country"
                  maxLength={120}
                  required
                  className={inputClass}
                />

                <p className="mt-7 text-xs font-bold tracking-widest">
                  POPULAR PICKS
                </p>

                <div className="mt-3 flex flex-wrap gap-3">
                  {['Switzerland', 'Japan', 'Italy', 'Bali'].map(
                    (place) => (
                      <ChoiceButton
                        key={place}
                        selected={trip.destination === place}
                        onClick={() => {
                          updateTrip({ destination: place })
                          setError('')
                        }}
                      >
                        {place}
                      </ChoiceButton>
                    ),
                  )}
                </div>
              </section>

              <aside className={panelClass}>
                <h2 className="text-2xl font-bold">
                  A little inspiration
                </h2>

                <p className="mt-4 leading-7">
                  Mountains, culture, coastlines or city lights —
                  your next journey begins with a place.
                </p>

                <div className="mt-6 rounded-xl bg-[#edf3f3] p-6">
                  <p className="text-sm leading-6">
                    Choose a popular destination or type somewhere
                    you have always wanted to visit.
                  </p>
                </div>
              </aside>
            </div>
          )}

          {step === 'dates' && (
            <section className={panelClass}>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="departureDate"
                    className="block font-semibold"
                  >
                    Departure date
                  </label>

                  <input
                    id="departureDate"
                    type="date"
                    min={todayLocal()}
                    value={trip.departureDate}
                    onChange={(event) => {
                      updateTrip({
                        departureDate: event.target.value,
                      })
                      setError('')
                    }}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="returnDate"
                    className="block font-semibold"
                  >
                    Return date
                  </label>

                  <input
                    id="returnDate"
                    type="date"
                    min={
                      trip.departureDate > todayLocal()
                        ? trip.departureDate
                        : todayLocal()
                    }
                    value={trip.returnDate}
                    onChange={(event) => {
                      updateTrip({
                        returnDate: event.target.value,
                      })
                      setError('')
                    }}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <fieldset className="mt-8">
                <legend className="text-xl font-bold">
                  Who’s travelling?
                </legend>

                <label
                  htmlFor="travellers"
                  className="mt-4 block text-sm font-semibold"
                >
                  Number of travellers
                </label>

                <select
                  id="travellers"
                  value={trip.travellers}
                  onChange={(event) => {
                    updateTrip({
                      travellers: Number(event.target.value),
                    })
                    setError('')
                  }}
                  className={`${inputClass} max-w-xs`}
                >
                  {Array.from({ length: 20 }, (_, index) => index + 1).map(
                    (count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? 'traveller' : 'travellers'}
                      </option>
                    ),
                  )}
                </select>
              </fieldset>

              <p className="mt-6 text-sm leading-6">
                {tripDays(trip.departureDate, trip.returnDate) > 0
                  ? `${tripDays(
                      trip.departureDate,
                      trip.returnDate,
                    )} trip days, including departure and return.`
                  : 'You can adjust these details later.'}
              </p>
            </section>
          )}

          {step === 'preferences' && (
            <section className={panelClass}>
              <div className="grid gap-9 lg:grid-cols-2">
                <div className="space-y-8">
                  <fieldset>
                    <legend className="text-xl font-bold">
                      What’s your travel style?
                    </legend>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {['Relaxed', 'Balanced', 'Adventure'].map(
                        (style) => (
                          <ChoiceButton
                            key={style}
                            selected={trip.travelStyle === style}
                            onClick={() =>
                              updateTrip({ travelStyle: style })
                            }
                          >
                            {style}
                          </ChoiceButton>
                        ),
                      )}
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="text-xl font-bold">
                      Preferred budget
                    </legend>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {[
                        'Budget-friendly',
                        'Comfortable',
                        'Luxury',
                      ].map((level) => (
                        <ChoiceButton
                          key={level}
                          selected={trip.budgetLevel === level}
                          onClick={() =>
                            updateTrip({ budgetLevel: level })
                          }
                        >
                          {level}
                        </ChoiceButton>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="budget"
                      className="block font-semibold"
                    >
                      Total trip budget (₹ INR)
                    </label>

                    <input
                      id="budget"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      placeholder="For example, 75000"
                      value={trip.budget}
                      onChange={(event) => {
                        updateTrip({ budget: event.target.value })
                        setError('')
                      }}
                      aria-describedby="budget-help"
                      required
                      className={inputClass}
                    />

                    <p
                      id="budget-help"
                      className="mt-2 text-sm leading-6"
                    >
                      For all travellers combined, for the entire trip.
                    </p>
                  </div>
                </div>

                <fieldset>
                  <legend className="text-xl font-bold">
                    Interests
                  </legend>

                  <p className="mt-3 text-sm">
                    Choose one or more.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3">
                    {[
                      'Nature',
                      'Food',
                      'Culture',
                      'History',
                      'Photography',
                      'Shopping',
                    ].map((interest) => (
                      <ChoiceButton
                        key={interest}
                        selected={trip.interests.includes(interest)}
                        onClick={() => {
                          toggleInterest(interest)
                          setError('')
                        }}
                      >
                        {interest}
                      </ChoiceButton>
                    ))}
                  </div>
                </fieldset>
              </div>
            </section>
          )}

          {step === 'inspiration' && (
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <section className={panelClass}>
                <div
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(event) => {
                    event.preventDefault()
                    setDragActive(false)
                    acceptFile(event.dataTransfer.files[0])
                  }}
                  className={`rounded-xl border-2 border-dashed p-5 text-center ${
                    dragActive
                      ? 'border-[#247989] bg-[#d8eeee]'
                      : 'border-[#8ba8aa] bg-[#edf3f3]'
                  }`}
                >
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Your selected trip inspiration"
                      onError={() => {
                        setInspirationFile(null)
                        setError(
                          'This image could not be displayed. Try another file.',
                        )
                      }}
                      className="mx-auto max-h-64 rounded-lg object-contain"
                    />
                  ) : (
                    <>
                      <p aria-hidden="true" className="text-4xl">
                        ↑
                      </p>

                      <h2 className="mt-3 text-xl font-bold">
                        Drop your inspiration here
                      </h2>

                      <p className="mt-3 text-sm leading-6">
                        Photos, screenshots or moodboards
                      </p>
                    </>
                  )}

                  <label
                    htmlFor="inspiration"
                    className="mt-5 block text-sm font-semibold"
                  >
                    Choose an image · JPG, PNG or WebP · up to 5 MB
                  </label>

                  <input
                    id="inspiration"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      acceptFile(event.target.files?.[0])
                      event.target.value = ''
                    }}
                    className="mt-3 block w-full min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#102d43] file:px-4 file:py-3 file:text-white"
                  />

                  {inspirationFile && (
                    <div className="mt-4">
                      <p className="break-all text-sm">
                        {inspirationFile.name}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setInspirationFile(null)
                          setError('')
                        }}
                        className="mt-2 min-h-11 text-sm font-semibold underline"
                      >
                        Remove image
                      </button>
                    </div>
                  )}
                </div>

                <label
                  htmlFor="inspirationNotes"
                  className="mt-6 block font-semibold"
                >
                  What draws you to this image?
                </label>

                <textarea
                  id="inspirationNotes"
                  rows={4}
                  maxLength={1000}
                  value={trip.inspirationNotes}
                  onChange={(event) =>
                    updateTrip({
                      inspirationNotes: event.target.value,
                    })
                  }
                  placeholder="For example: quiet mountain stays, scenic cafés and slow travel..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-3 text-xs leading-5">
                  Local preview only. Re-select the image after a
                  browser refresh. Your written preferences are retained.
                </p>
              </section>

              <aside className={panelClass}>
                <h2 className="text-2xl font-bold">
                  TravelGenie Inspiration Lens
                </h2>

                <p className="mt-4 text-xs font-bold tracking-wide text-[#36575e]">
                  EXAMPLE OUTPUT — NOT LIVE ANALYSIS
                </p>

                <p className="mt-5 leading-7">
                  An image could help identify preferences such as:
                </p>

                <ul className="mt-4 flex flex-wrap gap-3">
                  {[
                    'Scenic nature',
                    'Slow travel',
                    'Cozy stays',
                    'Photography',
                  ].map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-[#edf3f3] px-4 py-2 text-sm"
                    >
                      {item}
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-sm leading-7">
                  This frontend does not analyse your image. Your
                  selected interests and written notes are included in
                  the trip draft.
                </p>
              </aside>
            </div>
          )}

          {step === 'review' && (
            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <section className={panelClass}>
                <h2 className="text-2xl font-bold">
                  Your trip at a glance
                </h2>

                <dl className="mt-4">
                  <ReviewItem
                    label="DESTINATION"
                    to="/plan/destination"
                  >
                    {trip.destination || 'Not selected'}
                  </ReviewItem>

                  <ReviewItem label="DATES" to="/plan/dates">
                    {formatTripDate(trip.departureDate)} –{' '}
                    {formatTripDate(trip.returnDate)}

                    {tripDays(
                      trip.departureDate,
                      trip.returnDate,
                    ) > 0 && (
                      <span className="mt-1 block text-sm">
                        {tripDays(
                          trip.departureDate,
                          trip.returnDate,
                        )}{' '}
                        days
                      </span>
                    )}
                  </ReviewItem>

                  <ReviewItem
                    label="TRAVELLERS"
                    to="/plan/dates"
                  >
                    {trip.travellers}{' '}
                    {trip.travellers === 1 ? 'person' : 'people'}
                  </ReviewItem>

                  <ReviewItem
                    label="BUDGET"
                    to="/plan/preferences"
                  >
                    {trip.budgetLevel} ·{' '}
                    {Number(trip.budget) > 0
                      ? new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency: 'INR',
                          maximumFractionDigits: 0,
                        }).format(Number(trip.budget))
                      : 'Amount not selected'}

                    <span className="mt-1 block text-sm">
                      Total for the whole group
                    </span>
                  </ReviewItem>

                  <ReviewItem
                    label="TRAVEL STYLE"
                    to="/plan/preferences"
                  >
                    {trip.travelStyle}
                  </ReviewItem>

                  <ReviewItem
                    label="INTERESTS"
                    to="/plan/preferences"
                  >
                    {trip.interests.join(', ') || 'Not selected'}
                  </ReviewItem>

                  <ReviewItem
                    label="INSPIRATION"
                    to="/plan/inspiration"
                  >
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Selected travel inspiration"
                        className="mb-3 max-h-40 rounded-lg object-contain"
                      />
                    )}

                    <span className="whitespace-pre-wrap text-base">
                      {trip.inspirationNotes ||
                        (inspirationFile
                          ? 'Image selected'
                          : 'No inspiration added — optional')}
                    </span>
                  </ReviewItem>
                </dl>
              </section>

              <aside className="rounded-2xl border border-[#9db8bd] bg-[#edf3f3]/95 p-6 shadow-sm sm:p-8">
                <h2 className="text-2xl font-bold">
                  Ready to explore?
                </h2>

                <p className="mt-4 leading-7">
                  Your travel plan will bring together day-wise
                  experiences, a suggested route, and useful trip
                  details.
                </p>

                {missingSteps.length > 0 && (
                  <div className="mt-6">
                    <p className="font-semibold">
                      Complete these details first:
                    </p>

                    <ul className="mt-3 space-y-4">
                      {missingSteps.map((item) => (
                        <li key={item.to}>
                          <Link
                            to={item.to}
                            className="font-semibold text-[#175c70] underline"
                          >
                            {item.label}
                          </Link>

                          <p className="mt-1 text-sm leading-6">
                            {item.message}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  disabled={missingSteps.length > 0}
                  onClick={openItinerary}
                  className="primary-button mt-7 w-full disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Generate My Itinerary →
                </button>

                <p className="mt-4 text-xs leading-6">
                  Frontend demo: live AI generation will be connected
                  next semester. The itinerary screen is the next
                  implementation stage.
                </p>
              </aside>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <Link to={backPath} className="secondary-button">
              ← Back
            </Link>

            {step !== 'review' && (
              <div className="flex flex-wrap items-center gap-4">
                {step === 'inspiration' && (
                  <Link
                    to="/plan/review"
                    className="secondary-button"
                  >
                    Continue without adding more
                  </Link>
                )}

                <button type="submit" className="primary-button">
                  {step === 'inspiration'
                    ? 'Use These Preferences →'
                    : step === 'preferences'
                      ? 'Add Inspiration →'
                      : 'Continue →'}
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </main>
  )
}