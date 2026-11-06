import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  destinations,
  destinationCategories,
} from '../data/destinations'

const workflow = [
  {
    title: 'Choose Destination',
    description: 'Pick the place you want to visit.',
  },
  {
    title: 'Enter Trip Details',
    description: 'Set dates, number of travellers and budget.',
  },
  {
    title: 'Personalize Your Trip',
    description: 'Choose interests and upload inspiration photos.',
  },
  {
    title: 'Generate Itinerary',
    description: 'Get a customized day-by-day travel plan.',
  },
  {
    title: 'Discover Hotels',
    description: 'Explore stays within budget; book on hotel websites.',
  },
  {
    title: 'Navigate Smartly',
    description: 'Review routes, weather alerts and AI plan suggestions.',
  },
]

export default function LandingPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const query = search.trim().toLowerCase()

  const filteredDestinations = destinations.filter((destination) => {
    const searchableText = [
      destination.name,
      destination.location,
      destination.category,
      ...destination.tags,
    ]
      .join(' ')
      .toLowerCase()

    const matchesSearch = searchableText.includes(query)

    const matchesCategory =
      category === 'All' || destination.tags.includes(category)

    return matchesSearch && matchesCategory
  })

  return (
    <main>
      {/* SECTION 1: HOME */}
      <section
        id="home"
        aria-labelledby="home-heading"
        className="page-section home-background relative isolate flex min-h-[calc(100svh-80px)] items-center justify-center px-5 py-20"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-black/10"
        />

        <div className="w-full max-w-4xl text-center">
        
        {/* Brand title and tagline */}
<div className="mb-8 text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.5)] sm:mb-10">
  <div
    className="brand whitespace-nowrap text-[clamp(2.5rem,7vw,6rem)] leading-tight tracking-tight"
    aria-label="TravelGenie AI"
  >
    Travel<span className="text-[#78d2df]">Genie</span> AI
  </div>

  <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] sm:text-sm sm:tracking-[0.3em] lg:text-base">
    PLAN • EXPLORE • EXPERIENCE
  </p>

  <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.22em] sm:text-sm sm:tracking-[0.3em] lg:text-base">
    THE WORLD SMARTER
  </p>
</div>

          <p className="mb-8 text-sm font-semibold tracking-wide text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.7)] sm:text-lg">
            The World Awaits. Let AI Lead the Way.
          </p>

          <div className="rounded-2xl border border-white/50 bg-white/75 px-6 py-8 shadow-lg backdrop-blur-sm sm:px-10 sm:py-10">
            <h1
              id="home-heading"
              className="text-3xl font-bold leading-tight sm:text-5xl"
            >
              Your Journey, Our Intelligence.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#233d48] sm:text-lg">
              Discover destinations, create personalized itineraries,
              and plan unforgettable journeys with the power of AI.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link to="/plan/destination" className="secondary-button">
                Start Planning
              </Link>

              <Link to="/#explore" className="secondary-button">
                Explore Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: EXPLORE */}
      <section
        id="explore"
        aria-labelledby="explore-heading"
        className="page-section explore-background min-h-[calc(100svh-80px)] px-5 py-16 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl rounded-2xl bg-[#f7f3e9]/80 p-6 backdrop-blur-sm sm:p-8">
            <p className="text-xs font-bold tracking-[0.2em] text-[#225d69]">
              CURATED FOR THE CURIOUS
            </p>

            <h2
              id="explore-heading"
              className="mt-4 text-4xl font-bold leading-tight sm:text-5xl"
            >
              Explore Beyond the Ordinary.
            </h2>

            <p className="mt-4 leading-7">
              From iconic cities to hidden escapes, discover a journey
              that feels like yours.
            </p>
          </div>

          <div className="mt-8 max-w-2xl">
            <label
              htmlFor="destination-search"
              className="mb-2 block rounded bg-white/90 px-3 py-2 text-sm font-semibold"
            >
              Find your destination
            </label>

            <input
              id="destination-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search destinations, countries, or experiences..."
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base shadow-sm focus:border-[#247989] focus:outline-[#247989]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter destinations by category"
            className="mt-5 flex flex-wrap gap-3"
          >
            {destinationCategories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`min-h-11 rounded-full px-5 py-2 text-sm font-semibold shadow-sm ${
                  category === item
                    ? 'bg-[#102d43] text-white'
                    : 'bg-white text-[#102d43] hover:bg-slate-100'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p
            role="status"
            className="mt-6 inline-block rounded bg-white/90 px-3 py-2 text-sm"
          >
            {filteredDestinations.length}{' '}
            {filteredDestinations.length === 1
              ? 'destination'
              : 'destinations'}{' '}
            found
          </p>

          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredDestinations.map((destination) => (
              <article
                key={destination.id}
                className="overflow-hidden rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lg"
              >
                <img
                  src={destination.image}
                  alt={destination.alt}
                  loading="lazy"
                  width="600"
                  height="450"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />

                <div className="px-2 pb-3 pt-5">
                  <h3 className="text-xl font-bold">
                    {destination.name}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {destination.location} · {destination.category}
                  </p>

                  <Link
                    to={`/plan/destination?destination=${encodeURIComponent(
                      destination.location,
                    )}`}
                    className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#206b79] underline-offset-4 hover:underline"
                  >
                    Plan a trip here
                    <span aria-hidden="true" className="ml-2">
                      →
                    </span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {filteredDestinations.length === 0 && (
            <div className="mt-6 rounded-2xl bg-white/95 p-8">
              <h3 className="text-2xl font-bold">
                No matching destinations yet.
              </h3>

              <p className="mt-3 leading-7">
                Try another search or choose a different category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                }}
                className="primary-button mt-5"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: DASHBOARD OVERVIEW */}
      <section
        id="overview"
        aria-labelledby="overview-heading"
        className="page-section map-background min-h-[calc(100svh-80px)] px-5 py-16 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl rounded-xl bg-[#faf7ef]/75 p-5">
            <h2
              id="overview-heading"
              className="text-4xl font-bold sm:text-5xl"
            >
              Dashboard Overview
            </h2>

            <p className="mt-4 text-lg leading-7">
              Your simple guide to creating the perfect personalized
              itinerary.
            </p>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {workflow.map((step, index) => (
              <li
                key={step.title}
                className="relative rounded-xl border border-[#d8d1c3] bg-white/95 p-7 shadow-sm"
              >
                <span className="text-sm font-bold tracking-widest text-[#247989]">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <h3 className="mt-3 text-2xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {step.description}
                </p>

                {index < workflow.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mt-5 block text-2xl text-[#247989]"
                  >
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>

          <div className="mt-10 text-center">
            <Link
              to="/plan/destination"
              className="primary-button bg-[#247989]"
            >
              Start Planning
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#102d43] px-5 py-6 text-center text-sm text-white/85">
        TravelGenie AI · Personalized Smart Travel Planner
      </footer>
    </main>
  )
}