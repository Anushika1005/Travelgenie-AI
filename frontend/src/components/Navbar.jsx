import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 bg-[#102d43] text-white shadow-sm">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-20 w-full flex-wrap items-center justify-between gap-4 px-5 py-4 lg:flex-nowrap lg:gap-6 lg:px-6 xl:px-10"
      >
        <Link
          to="/#home"
          onClick={closeMenu}
          className="brand shrink-0 whitespace-nowrap text-2xl font-bold tracking-tight"
        >
          Travel<span className="text-[#74ccdf]">Genie</span> AI
        </Link>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg border border-white/30 px-4 py-2 text-sm lg:hidden"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <div
          id="main-menu"
          className={`${
            menuOpen ? 'flex' : 'hidden'
        } w-full flex-col gap-2 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-3 lg:whitespace-nowrap xl:gap-6 2xl:gap-8`}
        >
          <Link
            to="/#home"
            onClick={closeMenu}
            className="rounded px-2 py-3 text-sm hover:bg-white/10 lg:text-base lg:font-medium"
          >
            Home
          </Link>

          <Link
            to="/plan/destination"
            onClick={closeMenu}
            className="rounded px-2 py-3 text-sm hover:bg-white/10 lg:text-base lg:font-medium"
          >
            Plan Trip
          </Link>

          <Link
            to="/#explore"
            onClick={closeMenu}
            className="rounded px-2 py-3 text-sm hover:bg-white/10 lg:text-base lg:font-medium"
          >
            Explore
          </Link>

          <Link
            to="/#overview"
            onClick={closeMenu}
            className="rounded px-2 py-3 text-sm hover:bg-white/10 lg:text-base lg:font-medium"
          >
            Overview
          </Link>

          <Link
            to="/profile"
            onClick={closeMenu}
            className="rounded px-2 py-3 text-sm hover:bg-white/10 lg:text-base lg:font-medium"
          >
            My Trip Profile
          </Link>

          <Link
            to="/login"
            onClick={closeMenu}
            className="rounded px-2 py-3 text-sm hover:bg-white/10 lg:text-base lg:font-medium"
          >
            Login
          </Link>

          <Link
            to="/signup"
            onClick={closeMenu}
            className="rounded-lg bg-white px-4 py-3 text-center text-sm font-semibold text-[#102d43] lg:px-5 lg:text-base"
          >
            Sign Up
          </Link>
        </div>
      </nav>
    </header>
  )
}