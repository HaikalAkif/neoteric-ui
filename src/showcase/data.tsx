import type { ReactNode } from 'react'

import type { Beach } from './coast'

export const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
export const ICONS = {
  home: 'M3 9.500 10 3.500l7 6V16.500H3zM8 16.500v-5h4v5',
  stays: 'M2.500 16V5M2.500 13.500h15V16M17.500 13.500V11a2.500 2.500 0 0 0-2.500-2.500H8v5M5 11.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z',
  book: 'M3 6h14v2.500a1.500 1.500 0 0 0 0 3V14H3v-2.500a1.500 1.500 0 0 0 0-3zM12 6v8',
  trip: 'M3 5.500 7.500 3.500l5 2 4.500-2v11l-4.500 2-5-2L3 16.500zM7.500 3.500v11M12.500 5.500v11',
  room: 'M3 16.500h14M5 16.500V3.500h10v13M12 10.200v.1',
  crew: 'M3 16.500h14M5 16.500V11M8.500 16.500V6M12 16.500V9M15.500 16.500V4',
  bell: 'M5 8a5 5 0 0 1 10 0c0 4.500 1.500 5.500 1.500 5.500h-13S5 12.500 5 8zM8.500 16.200a1.800 1.800 0 0 0 3 0',
  save: 'M5.500 3h9v14L10 13.500 5.500 17z',
  share: 'M10 12.500V3M6.500 6 10 2.800 13.500 6M4.500 10v6.500h11V10',
  print: 'M6 7V3h8v4M6 14H3.500V7h13v7H14M6 11.500h8V17H6z',
  list: 'M7.500 5h9M7.500 10h9M7.500 15h9M3.500 5h.01M3.500 10h.01M3.500 15h.01',
  task: 'm4 10.500 4 4 8-9',
  stop: 'M10 17.500S4.500 12.300 4.500 8.300a5.500 5.500 0 0 1 11 0c0 4-5.500 9.200-5.500 9.200zM10 10a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600z',
  note: 'M5 3h7l3.500 3.500V17H5zM8 10h4.500M8 13h4.500',
  trash: 'M4 6h12M8 6V4h4v2M5.500 6l.7 10h7.600l.7-10',
  later: 'M10 5.500V10l3 2M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14z',
  bold: 'M6 4h5a3 3 0 0 1 0 6H6zM6 10h6a3 3 0 0 1 0 6H6z',
  italic: 'M9 4h5M6 16h5M11.500 4l-3 12',
  undo: 'M4 8h8a4 4 0 0 1 0 8H8M4 8l3.500-3.500M4 8l3.500 3.500',
  fan: 'M10 10V3.500c3.500 0 3.500 4 0 6.500zM10 10h6.500c0 3.500-4 3.500-6.500 0zM10 10v6.500c-3.500 0-3.500-4 0-6.500zM10 10H3.500c0-3.500 4-3.500 6.500 0z',
  lock: 'M5 9h10v7.500H5zM7 9V6.500a3 3 0 0 1 6 0V9',
  net: 'M3 6h14M3 10h14M3 14h14M6 3v14M10 3v14M14 3v14',
  quiet: 'M16.500 11.500A7 7 0 0 1 8.500 3.500a7 7 0 1 0 8 8',
  sun: 'M10 6.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M10 2v1M10 17v1M2 10h1M17 10h1M4.300 4.300l.7.700M15 15l.7.700M4.300 15.700l.7-.7M15 5l.7-.7',
  sound: 'M3 8v4h3l4 3.500v-11L6 8zM13 7.500a3.500 3.500 0 0 1 0 5M15.300 5a7 7 0 0 1 0 10',
  user: 'M10 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c.4-3.200 2.800-5 6-5s5.600 1.800 6 5',
  wave: 'M2.500 8c2.500 0 2.500-2 5-2s2.500 2 5 2 2.500-2 5-2M2.500 13.500c2.500 0 2.500-2 5-2s2.500 2 5 2 2.500-2 5-2',
}
export const icon = (name: keyof typeof ICONS, size?: number) => <Icon d={ICONS[name]} size={size} />

export const rm = (v: number) => `RM ${Math.round(v).toLocaleString('en')}`
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export const BEACHES: { id: Beach; title: string; detail: string; text: string }[] = [
  { id: 'juara', title: 'Juara', detail: 'Where the sun comes up', text: 'The long, quiet one on the far side. A truck over the hill, or a walk of two and a half hours, and then nothing but sand.' },
  { id: 'salang', title: 'Salang', detail: 'A reef at your feet', text: 'Clear water at the end of the ferry line. The reef starts where you can still stand, and the turtles come early.' },
  { id: 'nipah', title: 'Nipah', detail: 'One place to stay', text: 'No road and no shop. A boat brings you, a hammock keeps you, and in the evening the whole bay turns red.' },
  { id: 'tekek', title: 'Tekek', detail: 'The ferry and the shops', text: 'The village where most boats land. Coffee, bicycles, the only cash machine, and the airstrip.' },
  { id: 'mukut', title: 'Mukut', detail: 'Under the twin peaks', text: 'Two towers of stone over wooden houses. People come to climb them, or to look at those who do.' },
]
export const beachOf = (id: Beach) => BEACHES.find((b) => b.id === id)!

export type Kind = 'hut' | 'tree' | 'boat' | 'house' | 'tent'
export type Place = { id: string; name: string; beach: Beach; kind: Kind; price: number; stars: number; walk: number; breakfast: boolean; wants: string[]; text: string }
export const PLACES: Place[] = [
  { id: 'stilts', name: 'House on stilts', beach: 'salang', kind: 'hut', price: 320, stars: 4.8, walk: 1, breakfast: true, wants: ['reef', 'quiet'], text: 'The water goes under the floor. You hear it all night.' },
  { id: 'canopy', name: 'Room in the canopy', beach: 'juara', kind: 'tree', price: 410, stars: 4.9, walk: 6, breakfast: true, wants: ['forest', 'quiet'], text: 'Up a ladder, among the leaves, with a view over the bay.' },
  { id: 'ferryman', name: 'The ferryman’s boat', beach: 'nipah', kind: 'boat', price: 260, stars: 4.5, walk: 2, breakfast: false, wants: ['reef', 'quiet'], text: 'He sold the ferry and kept this one. Two bunks and a stove.' },
  { id: 'kampung', name: 'Kampung house', beach: 'mukut', kind: 'house', price: 180, stars: 4.6, walk: 3, breakfast: true, wants: ['forest', 'family'], text: 'Four rooms, a big table, and Mak Yah’s cooking.' },
  { id: 'sand', name: 'Tent on the sand', beach: 'juara', kind: 'tent', price: 75, stars: 4.2, walk: 1, breakfast: false, wants: ['waves', 'quiet'], text: 'A bed, a lamp and a zip. Dawn wakes you.' },
  { id: 'jetty', name: 'Rooms at the jetty', beach: 'tekek', kind: 'house', price: 130, stars: 3.9, walk: 1, breakfast: false, wants: ['family'], text: 'Off the boat and into the shower. Coffee downstairs.' },
  { id: 'reef', name: 'Reef cabin', beach: 'salang', kind: 'hut', price: 245, stars: 4.7, walk: 2, breakfast: false, wants: ['reef', 'family'], text: 'Masks hang at the door. The reef is ten steps away.' },
  { id: 'peaks', name: 'Hut below the peaks', beach: 'mukut', kind: 'tree', price: 290, stars: 4.7, walk: 9, breakfast: true, wants: ['forest', 'quiet'], text: 'Where the climb begins. A waterfall is your bath.' },
  { id: 'surf', name: 'Surf bunk', beach: 'juara', kind: 'tent', price: 60, stars: 4.1, walk: 2, breakfast: false, wants: ['waves'], text: 'Boards on the wall, and someone who knows the wind.' },
  { id: 'captain', name: 'Captain’s cabin', beach: 'tekek', kind: 'boat', price: 210, stars: 4.4, walk: 4, breakfast: true, wants: ['family'], text: 'Moored for good. The children get the wheel.' },
  { id: 'hammock', name: 'Hammock house', beach: 'nipah', kind: 'house', price: 350, stars: 4.9, walk: 1, breakfast: true, wants: ['quiet', 'reef'], text: 'The only house in the bay. Six hammocks, and no signal.' },
  { id: 'lookout', name: 'The lookout', beach: 'nipah', kind: 'tree', price: 385, stars: 4.6, walk: 7, breakfast: true, wants: ['forest', 'quiet'], text: 'High over the bay, where the evening lasts longest.' },
]
export const WANTS = [
  { value: 'reef', label: 'Reef' },
  { value: 'quiet', label: 'Quiet' },
  { value: 'forest', label: 'Forest' },
  { value: 'waves', label: 'Waves' },
  { value: 'family', label: 'With children' },
]

const TONES: Record<Beach, { sky: [string, string]; hill: string; sea: string; sun: number }> = {
  juara: { sky: ['#f7b27a', '#fde3c2'], hill: '#c98a78', sea: '#2f8f9d', sun: 0.72 },
  salang: { sky: ['#7cc4d6', '#dff3f2'], hill: '#4f9d88', sea: '#0f6d86', sun: 0.26 },
  nipah: { sky: ['#e98a72', '#f8cf9f'], hill: '#9a4f5e', sea: '#7a3a4c', sun: 0.52 },
  tekek: { sky: ['#a7c7e7', '#f3efe6'], hill: '#6f9bb5', sea: '#33658a', sun: 0.18 },
  mukut: { sky: ['#5a5a9c', '#f0a89c'], hill: '#4b4478', sea: '#2b2f5e', sun: 0.64 },
}
const HOMES: Record<Kind, ReactNode> = {
  hut: (
    <g>
      <path d="M176 176v52M208 176v56M240 176v56M272 176v50" stroke="#3b2a22" strokeWidth="4" />
      <path d="M168 142h112v36H168z" fill="#8a5a3a" />
      <path d="M154 144 196 104h56l42 40z" fill="#5a3826" />
      <path d="M190 152h18v26h-18zM222 152h34v14h-34z" fill="#ffe0a3" />
      <path d="M150 178h150v6H150z" fill="#3b2a22" />
    </g>
  ),
  tree: (
    <g>
      <path d="M214 90c-6 50-2 90-10 160h34c-8-60-4-110-2-160z" fill="#4a3226" />
      <circle cx="176" cy="84" r="46" fill="#2f6b4f" />
      <circle cx="268" cy="78" r="52" fill="#37795a" />
      <circle cx="222" cy="52" r="50" fill="#44896a" />
      <path d="M178 128h92v42h-92z" fill="#9a6844" />
      <path d="M168 130 224 98l56 32z" fill="#54331f" />
      <path d="M196 140h20v18h-20zM232 140h20v18h-20z" fill="#ffe0a3" />
      <path d="M186 170v72M200 170v72M186 184h14M186 200h14M186 216h14M186 232h14" stroke="#54331f" strokeWidth="3" />
    </g>
  ),
  boat: (
    <g>
      <path d="M140 196h172l-26 34H164z" fill="#b5402c" />
      <path d="M136 190h180v8H136z" fill="#f6dfb8" />
      <path d="M188 154h74v36h-74z" fill="#f4ead8" />
      <path d="M180 148h90v8h-90z" fill="#1a6272" />
      <path d="M200 164h18v14h-18zM230 164h18v14h-18z" fill="#2b4a5a" />
      <path d="M170 190V96M170 100l34 44" stroke="#3b2a22" strokeWidth="3" />
    </g>
  ),
  house: (
    <g>
      <path d="M150 158h150v70H150z" fill="#f0dcc0" />
      <path d="M136 160 178 116h94l42 44z" fill="#a34a34" />
      <path d="M168 176h26v24h-26zM256 176h26v24h-26z" fill="#1a6272" />
      <path d="M212 176h26v52h-26z" fill="#6b4028" />
      <path d="M140 226h170v8H140z" fill="#7a5a44" />
    </g>
  ),
  tent: (
    <g>
      <path d="M150 232 224 122l76 110z" fill="#f4ead8" />
      <path d="M224 122 300 232h-46z" fill="#d9c7a8" />
      <path d="M224 122 202 232h40z" fill="#ffd68f" />
      <path d="M224 122 V108" stroke="#3b2a22" strokeWidth="3" />
    </g>
  ),
}
const palm = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0C-4-40 6-80 14-112" stroke="#2a3a34" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d="M14-112C-10-134-40-126-56-104-34-116-8-112 14-112zM14-112C6-146-20-160-44-154-20-148 4-132 14-112zM14-112C24-146 52-158 74-146 48-144 28-130 14-112zM14-112C42-128 68-116 78-92 58-108 34-112 14-112z" fill="#22463c" />
  </g>
)

/** A place or a beach as a drawing, so that the demo needs nobody's photos. */
export function Picture({ beach, kind, name, className }: { beach: Beach; kind?: Kind; /** What it shows. Without it the drawing is only there to be looked at. */ name?: string; className?: string }) {
  const { sky, hill, sea, sun } = TONES[beach]
  const id = `sky-${beach}`
  return (
    <svg className={className} viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" role={name ? 'img' : undefined} aria-label={name} aria-hidden={name ? undefined : true}>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={sky[0]} />
        <stop offset="0.6" stopColor={sky[1]} />
      </linearGradient>
      <rect width="400" height="280" fill={`url(#${id})`} />
      <circle cx={400 * sun} cy="86" r="30" fill="#fff6e2" />
      <path d={beach === 'mukut' ? 'M0 150 60 120 118 40 146 92 176 34 226 116 300 132 400 118V170H0z' : `M0 146Q${70 + sun * 90} 66 ${170 + sun * 70} 126T400 132V170H0z`} fill={hill} opacity="0.7" />
      <path d="M0 150H400V280H0z" fill={sea} />
      <path d="M24 168h70M150 162h52M300 170h64M60 186h40M330 190h40" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <path d="M0 240Q110 206 240 226T400 214V280H0z" fill="#f6dfb8" />
      {kind && HOMES[kind]}
      {palm(kind ? 66 : 84, 256, kind ? 1 : 1.250)}
      {palm(356, 250, 0.8)}
    </svg>
  )
}

export const PEOPLE = [
  { id: 'aina', name: 'Nur Aina', status: 'here' as const },
  { id: 'wei', name: 'Wei Ming', status: 'busy' as const },
  { id: 'kavi', name: 'Kavitha Raj', status: 'away' as const },
  { id: 'mei', name: 'Mei Lin' },
  { id: 'faris', name: 'Faris Hakim' },
  { id: 'sofea', name: 'Sofea Tan' },
]
