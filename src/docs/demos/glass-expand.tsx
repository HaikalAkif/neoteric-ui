import { GlassExpand } from '@/components/neoteric/glass-expand'

export default function ExpandDemo() {
  return (
    <GlassExpand
      title="The walk to Juara"
      style={{ width: 'min(300px, 100%)' }}
      more={
        <>
          <p>The path starts behind the mosque in Tekek. The first hour goes up, on stones, and it is steep. Go early, because there is no wind under the trees.</p>
          <p>At the top there is a rock to sit on. From there it goes down for another hour, past a waterfall that you hear long before you see it.</p>
          <p>A truck takes you back for RM 35. The last one leaves at five.</p>
        </>
      }
    >
      <p>7 km through the forest, about two and a half hours.</p>
    </GlassExpand>
  )
}
