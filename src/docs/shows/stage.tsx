'use client'

import type { LiveBackdrop } from '@/components/neoteric/engine/stage'
import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassStage } from '@/components/neoteric/glass-stage'

const tide: LiveBackdrop = {
  // The stage sets uSize, uScale and uTime. uWarm is our own.
  fragment: `#version 300 es
precision highp float;
uniform vec2 uSize;   // of the stage, in CSS pixels
uniform float uScale; // device pixels in a CSS pixel
uniform float uTime;  // in seconds
uniform vec3 uWarm;
out vec4 color;

void main() {
  vec2 p = gl_FragCoord.xy / uScale / uSize.y;
  float swell = sin(p.x * 3.0 + uTime * 0.5) + sin(p.y * 7.0 - uTime * 0.3);
  float wave = sin(p.x * 5.0 + p.y * 6.0 + swell * 1.4);
  vec3 cool = vec3(0.04, 0.2, 0.27);
  color = vec4(mix(cool, uWarm, smoothstep(-0.9, 1.0, wave)), 1.0);
}`,
  update: (gl, at) => gl.uniform3f(at('uWarm'), 0.86, 0.42, 0.25),
}

export default function Page() {
  return (
    <GlassStage
      backdrop={tide}
      // Holds still for people who asked for less motion.
      onStage={(stage) => void (stage.playing = !stage.reduced)}
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        // Seen only where there is no WebGL2.
        background: 'linear-gradient(120deg, #0a3345, #db6b40)',
      }}
    >
      <GlassPane style={{ padding: '32px 40px' }}>High tide</GlassPane>
    </GlassStage>
  )
}
