import { createContext, useContext, type ReactNode } from 'react'

import type { GlassDatesValue } from '@/components/neoteric/glass-dates'

import { PLACES, type Place } from './data'
import type { Beach } from './coast'

export const VIEWS = {
  home: 'Home',
  stays: 'Stays',
  book: 'Book',
  trip: 'Trip',
  room: 'Room',
  crew: 'Crew',
} as const
export type View = keyof typeof VIEWS

export const BOATS = [
  { value: 'ferry', label: 'Ferry', detail: 'Two hours from Mersing, with room for a bicycle.', price: 35 },
  { value: 'speed', label: 'Speedboat', detail: 'Under an hour, and straight to your beach.', price: 90 },
  { value: 'plane', label: 'Small plane', detail: 'From Subang, on Fridays and Sundays.', price: 280 },
]

/** What the visitor has chosen. It goes with them from page to page, as in a real shop. */
export type Site = {
  view: View
  go: (view: View) => void
  beach: Beach
  setBeach: (beach: Beach) => void
  stay: GlassDatesValue
  setStay: (stay: GlassDatesValue) => void
  guests: { adults: number; children: number }
  setGuests: (guests: { adults: number; children: number }) => void
  place: Place
  setPlace: (place: Place) => void
  saved: string[]
  toggleSaved: (id: string) => void
  boat: string
  setBoat: (boat: string) => void
  booked: boolean
  setBooked: (booked: boolean) => void
}
export const SiteContext = createContext<Site | null>(null)
export const useSite = () => useContext(SiteContext)!

export const inDays = (n: number) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)
}
export const FIRST_STAY = { from: inDays(12), to: inDays(16) }
export const FIRST_PLACE = PLACES.find((p) => p.id === 'canopy')!

const brief = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
export const nightsOf = ({ from, to }: GlassDatesValue) => (from && to ? Math.round((+to - +from) / 864e5) : 1)
export const datesOf = ({ from, to }: GlassDatesValue) => (from ? `${brief.format(from)}${to ? ` to ${brief.format(to)}` : ''}` : 'Any day')

/** Says which component something is, for “Look inside”. It takes no room of its own. */
export const Part = ({ is, children }: { is: string; children: ReactNode }) => (
  <span data-part={is} style={{ display: 'contents' }}>
    {children}
  </span>
)

export const Section = ({ title, text, children, id, end }: { title: string; text?: ReactNode; children: ReactNode; id?: string; end?: ReactNode }) => (
  <section className="sc-section" aria-labelledby={`${id ?? title}-title`} id={id}>
    <div className="sc-head">
      <div>
        <h2 id={`${id ?? title}-title`}>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {end}
    </div>
    {children}
  </section>
)
