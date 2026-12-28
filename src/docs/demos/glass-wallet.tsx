import { GlassWallet } from '@/components/neoteric/glass-wallet'

const cards = [
  { id: 'ferry', title: 'Ferry', mark: '14 Mar', color: '#17607d', text: 'Mersing to Tekek, 10:30', code: 'TMN 4821' },
  { id: 'hut', title: 'Beach hut', mark: '3 nights', color: '#8a4a1f', text: 'Juara, from 14 to 17 March', code: 'JUA 077' },
  { id: 'dive', title: 'Dive pass', mark: '4 dives', color: '#4b3f8f', text: 'Two of four dives are left', code: 'DIV 1932' },
  { id: 'park', title: 'Marine park', mark: 'Paid', color: '#1f6b46', text: 'For one person, all year', code: 'MP 55 210' },
]

export default function WalletDemo() {
  return (
    <GlassWallet label="Your cards" cards={cards}>
      {(card) => (
        <>
          <p style={{ margin: 0 }}>{card.text}</p>
          <strong style={{ display: 'block', marginTop: 40, fontSize: 26, letterSpacing: '0.04em' }}>{card.code}</strong>
        </>
      )}
    </GlassWallet>
  )
}
