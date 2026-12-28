'use client'

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'

import { Scene, schedule, type Paint } from './engine/renderer'

const SceneContext = createContext<Scene | null>(null)
export const useScene = () => useContext(SceneContext)

/** Owns the backdrop: paints it, and lets every pane inside bend it. */
export function GlassScene({ paint, className = '', children, ...rest }: ComponentProps<'div'> & { paint: Paint }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [scene, setScene] = useState<Scene | null>(null)
  const latest = useRef(paint)

  useLayoutEffect(() => {
    const made = new Scene(canvas.current!, latest.current)
    setScene(made)
    const size = new ResizeObserver(() => made.repaint())
    size.observe(canvas.current!)
    addEventListener('scroll', schedule, { capture: true, passive: true })
    return () => {
      size.disconnect()
      removeEventListener('scroll', schedule, { capture: true })
      made.destroy()
    }
  }, [])

  useEffect(() => {
    latest.current = paint
    scene?.setPaint(paint)
  }, [scene, paint])

  return (
    <div {...rest} className={`glass-scene ${className}`}>
      <canvas ref={canvas} className="glass-scene-canvas" aria-hidden="true" />
      <SceneContext value={scene}>{children}</SceneContext>
    </div>
  )
}
