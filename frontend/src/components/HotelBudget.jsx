import { formatMoney } from '../data/buildDemoItinerary'

export default function HotelBudget({ hotel, nights, rooms }) {
  return (
    <>
      <p className="text-lg font-bold">
        Sample {formatMoney(hotel.demoNightlyRate)}
      </p>

      <p className="mt-1 text-sm text-slate-600">
        Per room, per night
      </p>

      <p className="mt-4 font-semibold">
        Sample stay total: {formatMoney(hotel.estimatedTotal)}
      </p>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        {nights} nights × {rooms}{' '}
        {rooms === 1 ? 'room' : 'rooms'} ×{' '}
        {formatMoney(hotel.demoNightlyRate)}
      </p>

      <span
        className={`mt-4 inline-block rounded-full px-3 py-2 text-xs font-semibold ${
          hotel.withinBudget
            ? 'bg-[#dff0e5] text-[#21583a]'
            : 'bg-[#fff0d5] text-[#75500c]'
        }`}
      >
        {hotel.withinBudget
          ? 'Within sample accommodation allowance'
          : 'Above sample accommodation allowance'}
      </span>
    </>
  )
}