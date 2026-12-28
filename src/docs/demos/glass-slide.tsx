import { GlassSlide } from '@/components/neoteric/glass-slide'

export default function SlideDemo() {
  return (
    <GlassSlide done="Paid" onConfirm={() => {}}>
      Slide to pay RM 48
    </GlassSlide>
  )
}
