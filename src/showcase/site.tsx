import { createContext, useContext, type ReactNode } from 'react'

import type { Work } from './art'

export const VIEWS = { today: 'Today', works: 'Paintings', work: 'Painting', tickets: 'Tickets', visit: 'Your visit', desk: 'Staff desk' } as const
export type View = keyof typeof VIEWS

export const PRICES = { adult: 28, student: 14, child: 0 }
export type Guests = Record<keyof typeof PRICES, number>

/** What the visitor has chosen. It goes with them from page to page. */
export type Site = {
  /** The painting that is open. */
  work: Work
  go: (view: View, id?: string) => void
  /** How often the paintings were asked for. The same room may be asked for twice. */
  asked: number
  day: Date
  setDay: (day: Date) => void
  /** The hour they come in. */
  hour: number
  setHour: (hour: number) => void
  guests: Guests
  setGuests: (guests: Guests) => void
  booked: boolean
  setBooked: (booked: boolean) => void
  /** The paintings they want to see, in their order. */
  route: string[]
  setRoute: (route: string[]) => void
  keep: (id: string) => void
}
export const SiteContext = createContext<Site | null>(null)
export const useSite = () => useContext(SiteContext)!

export const inDays = (n: number) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)
}
export const longDay = (day: Date) => day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
export const closes = (day: Date) => (day.getDay() === 5 ? 23 : 21)
export const rm = (v: number) => `RM ${Math.round(v).toLocaleString('en')}`
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** Says which component something is, for “Look inside”. It takes no room of its own. */
export const Part = ({ is, children }: { is: string; children: ReactNode }) => (
  <span data-part={is} style={{ display: 'contents' }}>
    {children}
  </span>
)
