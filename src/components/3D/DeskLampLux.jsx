import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { DESK_TOP } from './layout'
import { lampBaseProfile, lampShadeProfile } from './shapes'
import { claimPress } from './clickGuard'
import { emitRoom } from './roomEvents'

const POS = [0.8, DESK_TOP, -0.4]
const HEAD = [-0.06, 0.4, 0.38] // lamp-local: over the mug
const CONE_H = 0.4
const OFF = new Color('#3b352c')
const ON = new Color('#fff0d2')
const NO_RAYCAST = () => null

function beamTexture() {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, 128) // canvas top = the shade end
  g.addColorStop(0, 'rgba(255,214,160,0.5)')
  g.addColorStop(0.4, 'rgba(255,214,160,0.14)')
  g.addColorStop(1, 'rgba(255,214,160,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 4, 128)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

export default function DeskLampLux({ on, enabled = true, onToggle, onHoverProp }) {
  const light = useRef()
  const target = useRef()
  const bulb = useRef()
  const beam = useRef()
  const dust = useRef()
  const level = useRef(on ? 1 : 0)
  const [hovered, setHovered] = useState(false)

  const g = useMemo(() => {
    const n = 70
    const motes = new Float32Array(n * 3)
    let s = 7
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < n; i++) {
      const h = rnd() // 0 at the shade, 1 at the desk
      const r = (0.05 + 0.2 * h) * Math.sqrt(rnd())
      const a = rnd() * Math.PI * 2
      motes.set([Math.cos(a) * r, -h * (CONE_H - 0.02), Math.sin(a) * r], i * 3)
    }
    return {
      motes,
      arm: new CatmullRomCurve3([
        new Vector3(0, 0.02, 0),
        new Vector3(0, 0.3, 0),
        new Vector3(-0.012, 0.44, 0.07),
        new Vector3(-0.04, 0.5, 0.24),
        new Vector3(HEAD[0], HEAD[1] + 0.078, HEAD[2]),
      ]),
      base: lampBaseProfile({ radius: 0.07, height: 0.026 }),
      shade: lampShadeProfile({ rMouth: 0.07, rTop: 0.018, height: 0.075 }),
      beamMap: beamTexture(),
    }
  }, [])

  useEffect(() => () => g.beamMap.dispose(), [g])

  useLayoutEffect(() => {
    light.current.target = target.current
  }, [])

  useEffect(() => {
    if (!hovered || !enabled) return undefined
    document.body.style.cursor = 'pointer'
    onHoverProp?.({ label: 'Desk lamp', hint: on ? 'Click for daylight' : 'Click for evening light' })
    return () => {
      document.body.style.cursor = 'auto'
      onHoverProp?.(null)
    }
  }, [hovered, enabled, on, onHoverProp])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    level.current += ((on ? 1 : 0) - level.current) * (1 - Math.exp(-5 * dt))
    const v = level.current
    if (light.current) light.current.intensity = 0.6 * v
    if (bulb.current) bulb.current.material.color.lerpColors(OFF, ON, v)
    if (beam.current) beam.current.material.opacity = 0.5 * v
    if (dust.current) {
      dust.current.material.opacity = 0.7 * v
      dust.current.rotation.y += dt * 0.07
    }
  })

  const black = { color: '#1c1c1e', roughness: 0.42, metalness: 0.7 }

  return (
    <group
      position={POS}
      onPointerOver={(e) => {
        if (!enabled) return
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onPointerDown={(e) => {
        if (!enabled) return
        e.stopPropagation()
        claimPress()
      }}
      onClick={(e) => {
        if (!enabled) return
        e.stopPropagation()
        onToggle?.()
        emitRoom('lamp', { x: POS[0], z: POS[2] })
      }}
    >
      <mesh castShadow receiveShadow>
        <latheGeometry args={[g.base, 40]} />
        <meshStandardMaterial {...black} />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[g.arm, 48, 0.0065, 10, false]} />
        <meshStandardMaterial {...black} />
      </mesh>
      <group position={HEAD}>
        <mesh castShadow>
          <latheGeometry args={[g.shade, 40]} />
          <meshStandardMaterial color="#b28f5a" roughness={0.3} metalness={1} side={DoubleSide} />
        </mesh>
        <mesh ref={bulb} position={[0, 0.028, 0]}>
          <sphereGeometry args={[0.02, 16, 12]} />
          <meshBasicMaterial color="#3b352c" toneMapped={false} />
        </mesh>
        {/* Always mounted: adding or removing a light recompiles every material. */}
        <spotLight
          ref={light}
          position={[0, 0.02, 0]}
          color="#ffb766"
          intensity={0}
          angle={0.6}
          penumbra={0.9}
          distance={2}
          decay={2}
        />
        <object3D ref={target} position={[0, -HEAD[1], 0]} />
        <mesh ref={beam} position={[0, -CONE_H / 2, 0]} raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.06, 0.26, CONE_H, 40, 1, true]} />
          <meshBasicMaterial
            map={g.beamMap}
            transparent
            opacity={0}
            depthWrite={false}
            blending={AdditiveBlending}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <points ref={dust} raycast={NO_RAYCAST}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[g.motes, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#ffe0b0"
            size={0.004}
            sizeAttenuation
            transparent
            opacity={0}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </points>
      </group>
    </group>
  )
}
