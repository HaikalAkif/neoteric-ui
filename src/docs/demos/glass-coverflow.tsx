import { useState } from 'react'

import { GlassCoverflow } from '@/components/neoteric/glass-coverflow'

const beaches = [
  { id: 'juara', title: 'Juara', detail: 'Where the sun comes up', sky: ['#f7b27a', '#fde3c2'], sea: '#2f8f9d', sun: 0.3 },
  { id: 'salang', title: 'Salang', detail: 'A reef at your feet', sky: ['#7cc4d6', '#dff3f2'], sea: '#0f6d86', sun: 0.7 },
  { id: 'nipah', title: 'Nipah', detail: 'One place to stay', sky: ['#e98a72', '#f8cf9f'], sea: '#7a3a4c', sun: 0.5 },
  { id: 'tekek', title: 'Tekek', detail: 'The ferry and the shops', sky: ['#a7c7e7', '#f3efe6'], sea: '#33658a', sun: 0.2 },
  { id: 'mukut', title: 'Mukut', detail: 'Under the twin peaks', sky: ['#29335c', '#e8757a'], sea: '#1b2141', sun: 0.6 },
  { id: 'genting', title: 'Genting', detail: 'Wooden houses over water', sky: ['#c4e3cb', '#fdf6dc'], sea: '#2d7d6a', sun: 0.8 },
]

const Beach = ({ id, sky, sea, sun }: (typeof beaches)[number]) => (
  <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <linearGradient id={`${id}-sky`} x2="0" y2="1">
      <stop stopColor={sky[0]} />
      <stop offset="0.65" stopColor={sky[1]} />
    </linearGradient>
    <rect width="200" height="200" fill={`url(#${id}-sky)`} />
    <circle cx={200 * sun} cy="86" r="22" fill="#fff6e2" />
    <path d={`M0 118 Q${40 + sun * 60} 62 ${90 + sun * 40} 106 T200 112 V130 H0z`} fill={sea} opacity="0.55" />
    <path d="M0 122H200V200H0z" fill={sea} />
    <path d="M20 140h48M96 150h60M40 164h70" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
    <path d="M0 186Q60 168 120 184T200 178V200H0z" fill="#f6dfb8" />
  </svg>
)

export default function CoverflowDemo() {
  const [at, setAt] = useState(2)
  return <GlassCoverflow label="Beaches" value={at} onChange={setAt} covers={beaches.map((beach) => ({ ...beach, picture: <Beach {...beach} /> }))} style={{ maxWidth: 720 }} />
}
