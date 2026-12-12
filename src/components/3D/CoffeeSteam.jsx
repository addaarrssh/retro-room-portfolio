import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, ShaderMaterial } from 'three'
import { DESK_TOP } from './layout'

const MUG = [0.74, -0.02] // world x, z of the mug in DeskClutter
const SURFACE_Y = DESK_TOP + 0.132 // coffee level after the mug's 1.65 scale
const H = 0.24

export default function CoffeeSteam({ strength = 0.3 }) {
  const mesh = useRef()
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.x += (sin(uv.y * 6.0 + uTime * 0.9) * 0.012 + sin(uv.y * 13.0 - uTime * 0.6) * 0.005) * uv.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          void main() {
            float n = noise(vec2(vUv.x * 3.0, vUv.y * 2.2 - uTime * 0.22)) * 0.6
                    + noise(vec2(vUv.x * 7.0 + 3.1, vUv.y * 5.0 - uTime * 0.35)) * 0.4;
            float sides = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
            float rise = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
            gl_FragColor = vec4(1.0, 0.98, 0.95, smoothstep(0.42, 0.85, n) * sides * rise * uOpacity);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [],
  )

  useEffect(() => () => mat.dispose(), [mat])

  useFrame(({ camera }, delta) => {
    mat.uniforms.uTime.value = performance.now() / 1000
    mat.uniforms.uOpacity.value += (strength - mat.uniforms.uOpacity.value) * Math.min(1, delta * 3)
    if (mesh.current) {
      mesh.current.rotation.y = Math.atan2(camera.position.x - MUG[0], camera.position.z - MUG[1])
    }
  })

  return (
    <mesh ref={mesh} position={[MUG[0], SURFACE_Y + H / 2, MUG[1]]} material={mat} raycast={() => null}>
      <planeGeometry args={[0.11, H, 1, 12]} />
    </mesh>
  )
}
