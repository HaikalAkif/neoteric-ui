import { useState } from 'react'

import { GlassReel } from '@/components/neoteric/glass-reel'

const list = (...words: string[]) => words.map((word) => ({ value: word, label: word }))
const drinks = list('Teh tarik', 'Kopi O', 'Milo ais', 'Sirap bandung', 'Limau ais', 'Cincau')
const sizes = list('Small', 'Regular', 'Large')
const sweet = list('0%', '25%', '50%', '75%', '100%')

export default function ReelDemo() {
  const [drink, setDrink] = useState('Milo ais')
  const [size, setSize] = useState('Regular')
  const [sugar, setSugar] = useState('50%')
  return (
    <GlassReel
      label="Your drink"
      wheels={[
        { label: 'Drink', options: drinks, value: drink, onChange: setDrink },
        { label: 'Size', options: sizes, value: size, onChange: setSize },
        { label: 'Sugar', options: sweet, value: sugar, onChange: setSugar },
      ]}
    />
  )
}
