import { GlassButton } from '@/components/neoteric/glass-button'
import { GlassToaster, toast } from '@/components/neoteric/glass-toast'

export default function ToastDemo() {
  return (
    <>
      <GlassButton onClick={() => toast('Message sent', { detail: 'To Aina and three others', action: { label: 'Undo', onPress: () => toast('Message taken back') } })}>
        Send the message
      </GlassButton>
      <GlassToaster />
    </>
  )
}
