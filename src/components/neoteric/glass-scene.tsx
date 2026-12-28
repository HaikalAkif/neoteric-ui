'use client'

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from 'react'

import type { Appearance, Look } from './engine/look'
import { Scene, schedule, type Paint } from './engine/renderer'
import { StageContext } from './glass-stage'

const SceneContext = createContext<Scene | null>(null)
/** The glass of every pane inside that does not say otherwise. */
export const GlassDefaults = createContext<{ look?: Look; appearance?: Appearance }>({})
export const useScene = () => useContext(SceneContext)

export type GlassSceneProps = ComponentProps<'div'> & {
  paint: Paint
  look?: Look
  appearance?: Appearance
  /** Paints the backdrop this many times finer, for glass that magnifies it. Set once. */
  detail?: number
}

/** Owns the backdrop: paints it, and lets every pane inside bend it. */
export function GlassScene({ paint, look: ownLook, appearance: ownAppearance, detail, className = '', children, ...rest }: GlassSceneProps) {
  const outer = useContext(GlassDefaults)
  const look = ownLook ?? outer.look
  const appearance = ownAppearance ?? outer.appearance
  const fine = useRef(detail)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [scene, setScene] = useState<Scene | null>(null)
  const latest = useRef(paint)
  const defaults = useMemo(() => ({ look, appearance }), [look, appearance])

  useLayoutEffect(() => {
    const made = new Scene(canvas.current!, latest.current, fine.current)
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
      <SceneContext value={scene}>
        <GlassDefaults value={defaults}>
          {/* A scene on a stage has a backdrop of its own. */}
          <StageContext value={null}>{children}</StageContext>
        </GlassDefaults>
      </SceneContext>
    </div>
  )
}
