import { formatMoney } from '../data/buildDemoItinerary'

export function getDemoReply(message, itinerary) {
  const text = message.toLowerCase().trim()

  if (/\b(weather|rain|forecast|storm)\b/.test(text)) {
    return {
      text:
        'Live weather is not connected in this prototype. ' +
        'You can open the example advisory and review a possible ' +
        'Day 2 / Day 4 swap. Changes are applied only when you accept them.',
      action: {
        label: 'Open Weather & Navigation',
        path: '/weather',
      },
    }
  }

  if (/\b(hotel|hotels|stay|stays|accommodation)\b/.test(text)) {
    return {
      text:
        'Open the hotel screen to compare sample stay costs with ' +
        'your accommodation allowance. The current demonstration ' +
        'catalogue covers Lucerne, Switzerland. Actual prices and ' +
        'availability must be checked on the official hotel websites.',
      action: {
        label: 'Explore Hotels',
        path: '/hotels',
      },
    }
  }

  if (/\b(budget|cost|costs|money|expense|expenses)\b/.test(text)) {
    const breakdown = itinerary.budgetBreakdown
      .map(
        (item) =>
          `${item.category}: ${formatMoney(item.amount)}`,
      )
      .join('\n')

    return {
      text:
        `Your total group budget is ${formatMoney(
          Number(itinerary.budget),
        )}.\n\n` +
        `${breakdown}\n\n` +
        'These are illustrative planning allowances, not verified prices.',
    }
  }

  const dayMatch = text.match(/\bday\s*(\d+)\b/)

  if (
    /\b(scenic|viewpoint|viewpoints|photography|nature)\b/.test(text)
  ) {
    const requestedDay = dayMatch
      ? Number(dayMatch[1])
      : null

    if (
      requestedDay !== null &&
      !itinerary.days.some((day) => day.day === requestedDay)
    ) {
      return {
        text:
          `Your itinerary has ${itinerary.duration} days. ` +
          'Please choose a day within that range.',
      }
    }

    return {
      text:
        `A scenic walk or viewpoint could be considered${
          requestedDay ? ` for Day ${requestedDay}` : ''
        }. ` +
        'This is a demo idea, not a verified attraction recommendation. ' +
        'Opening hours, weather and travel time would need checking. ' +
        'Your itinerary has not been changed.',
    }
  }

  if (dayMatch) {
    const requestedDay = Number(dayMatch[1])

    const day = itinerary.days.find(
      (item) => item.day === requestedDay,
    )

    if (!day) {
      return {
        text:
          `Your itinerary has ${itinerary.duration} days. ` +
          'Please ask about a day within that range.',
      }
    }

    return {
      text:
        `Day ${day.day} — ${day.title}\n\n` +
        day.activities
          .map((activity) => `${activity.time} · ${activity.title}`)
          .join('\n') +
        '\n\nThese are the activities currently displayed in your sample plan.',
    }
  }

  if (/\b(change|swap|update|reschedule)\b/.test(text)) {
    return {
      text:
        'The prototype supports an example weather-based swap ' +
        'between Day 2 and Day 4 for trips with at least four days. ' +
        'Review the proposed changes before applying them.',
      action: {
        label: 'Review Itinerary Suggestions',
        path: '/suggestions',
      },
    }
  }

  if (/\b(hello|hi|hey)\b/.test(text)) {
    return {
      text:
        `Hello! Your trip is to ${itinerary.destination} for ` +
        `${itinerary.duration} days. Ask about a day, your budget, ` +
        'hotels, or the example weather advisory.',
    }
  }

  return {
    text:
      'This demo can explain your current day-wise plan and budget, ' +
      'suggest a scenic activity idea, or open hotels and weather ' +
      'screens. Try “Show Day 2” or “Explain my budget”. ' +
      'Live AI responses will be connected next semester.',
  }
}