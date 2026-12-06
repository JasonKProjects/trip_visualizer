# AI Suggestions

AI suggestions should give the traveler concrete, destination-specific places
to visit and things to do. Avoid vague recommendations such as “explore the
city” or “experience the local culture.”

## Choose suggestions from the day's itinerary

- **A day trip has a location:** Focus suggestions on that destination. Name
  places or activities to visit there and briefly say what to do at each one.
- **The itinerary names neighborhoods:** Suggest specific places or activities
  in those neighborhoods, or nearby. Keep the suggestions centered on the
  named areas rather than giving a generic list for the whole city.
- **The itinerary names sights but no neighborhood:** Suggest popular tourist
  attractions in that day's city and list what to do at each. Suggestions may
  overlap with the official schedule.
- If the destination or area is unclear, ask rather than inventing where the
  traveler is going.

Use actual place names and concise, useful descriptions. Do not invent
transportation, timing, bookings, availability, or other itinerary details.
Flag details that need verification.

## Plan across the city's overnight stay

- First determine how many nights the itinerary actually spends in each city.
  Use the stay and overnight details, not just the number of schedule rows with
  that city name. Do not count a day-trip destination as an overnight stay.
- If the trip visits a city in separate stays, record each stay block as well
  as the combined city-night total, and avoid reusing attractions across those
  blocks when practical.
- Research attractions that make sense for that length of stay, then distribute
  distinct options across the days spent in the city. Avoid repeating the same
  attractions or generic suggestions on consecutive days.
- Keep each day's suggestions manageable and relevant to that day's plan.
  Arrival, departure, and transfer days may have fewer suggestions or none.
- A listed day trip or named neighborhood takes priority over general
  city-wide attractions for that day. Center suggestions on that destination
  or neighborhood, then distribute other city highlights among the remaining
  days in the stay.
- If the overnight city or number of nights is unclear, ask rather than
  guessing.

## When to refresh suggestions

- Whenever the user submits a new or revised schedule, first ask “Do you want
  AI suggestions?” Do this every time, regardless of the trip's age or earlier
  decisions. Add or refresh suggestions only after a yes; after a no or a
  declined question, leave existing suggestions unchanged and add none.
- If an updated schedule changes a day's city, create new suggestions for that
  day based on its new destination. Leave suggestions for other unchanged days
  alone.
- If the user asks for “new AI suggestions,” create new suggestions for the
  day or days they request, even if the itinerary has not changed. If the
  requested days are unclear, ask which days they mean.

## Keep suggestions separate from the confirmed itinerary

Store optional ideas in that day's `ai_suggestions` array, using
`{ "title": "...", "details": "..." }` entries. Keep them distinct from
scheduled activities, day trips, routes, and map pins, and do not imply that
they are booked or verified. Show non-empty suggestions in a collapsed,
accessible disclosure at the bottom of the day card.
