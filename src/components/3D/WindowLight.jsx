import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, NoToneMapping, ShaderMaterial } from 'three'

/* ==========================================================================
   WindowLight: late sun through a window that is never seen.

   Drawn on the sweep's own geometry, so it bends through the cove the way
   real light would. Each point is traced back along the key light to a window
   plane, which keeps the panes at the same angle as the furniture's shadows.
   One additive draw call, no extra light and no second shadow map.
   ========================================================================== */

/* `strength` is for the post stack, where this adds to linear light before tone
   mapping. Phones draw straight to the screen, already tone mapped and encoded,
   so the same look needs a different amount: `direct`. */
const LOOK = {
  LIGHT: { color: '#ffd9a0', strength: 0.34, direct: 0.12 },
  OVERHEAD: { color: '#ffffff', strength: 0, direct: 0 },
  DARK: { color: '#a9b6d2', strength: 0.022, direct: 0.06 },
}

export default function WindowLight({ geometry, appearance }) {
  const look = LOOK[appearance] ?? LOOK.LIGHT
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        uniforms: { uTime: { value: 0 }, uStrength: { value: 0 }, uColor: { value: new Color() } },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uStrength;
          uniform vec3 uColor;
          varying vec3 vWorld;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          float band(float v, float lo, float hi, float soft) {
            return smoothstep(lo - soft, lo + soft, v) * (1.0 - smoothstep(hi - soft, hi + soft, v));
          }
          void main() {
            vec3 dir = vec3(3.4, 5.4, 3.6);
            vec2 q = vWorld.xy + dir.xy * ((4.0 - vWorld.z) / dir.z);
            vec2 uv = (q - vec2(4.0, 10.9)) / vec2(5.6, 4.2);
            float frame = band(uv.x, 0.0, 1.0, 0.035) * band(uv.y, 0.0, 1.0, 0.035);
            // Glazing bars: three panes across, two up.
            float bx = abs(fract(uv.x * 3.0 + 0.5) - 0.5);
            float by = abs(fract(uv.y * 2.0 + 0.5) - 0.5);
            float bars = smoothstep(0.03, 0.11, bx) * smoothstep(0.02, 0.08, by);
            // Leaves outside, moving a little.
            vec2 sway = vec2(sin(uTime * 0.31) * 0.12, sin(uTime * 0.23 + 1.0) * 0.08);
            float n = noise(q * 2.3 + sway) * 0.65 + noise(q * 5.1 - sway * 1.7) * 0.35;
            float leaves = mix(0.45, 1.0, smoothstep(0.3, 0.62, n));
            gl_FragColor = vec4(uColor * frame * bars * leaves * uStrength, 1.0);
          }`,
      }),
    [],
  )
  useEffect(() => () => mat.dispose(), [mat])
  useEffect(() => {
    mat.uniforms.uColor.value.set(look.color)
  }, [mat, look])

  useFrame(({ gl }, delta) => {
    const u = mat.uniforms
    const goal = gl.toneMapping === NoToneMapping ? look.strength : look.direct
    u.uTime.value = performance.now() / 1000
    u.uStrength.value += (goal - u.uStrength.value) * Math.min(1, delta * 2.5)
  })

  return <mesh geometry={geometry} material={mat} raycast={() => null} renderOrder={0} />
}
