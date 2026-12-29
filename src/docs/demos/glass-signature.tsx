import { GlassSignature } from '@/components/neoteric/glass-signature'

export default function SignatureDemo() {
  return <GlassSignature label="Sign for the kayak" onChange={(svg) => console.debug(svg ? 'Signed' : 'Empty')} />
}
