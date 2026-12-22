import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

/* ==========================================================================
   Arrive: furniture taking its place while the camera pulls back.

   Until the reveal starts everything stands where it belongs, unseen behind
   the boot screen, so shaders and shadows are built from the finished room.
   On the reveal each piece jumps to its start pose and travels home once.
   Wall-clock time, so a throttled tab still ends with a complete room.

     grow   scales up out of `pivot` (the plant, from its pot)
     drop   settles onto the desk from a little above
     roll   slides in along x (the chair, on its castors)
   ========================================================================== */

const easeOut = (t) => 1 - Math.pow(1 - t, 4)
const easeBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)

export default function Arrive({ entered, kind = 'drop', delay = 0, ms = 900, pivot = [0, 0, 0], children }) {
  const group = useRef()
  const startedAt = useRef(0)
  const settled = useRef(false)

  useFrame(() => {
    const g = group.current
    if (!entered || settled.current || !g) return
    const now = performance.now()
    if (!startedAt.current) startedAt.current = now
    const t = Math.min(1, Math.max(0, (now - startedAt.current - delay) / ms))

    if (kind === 'roll') {
      g.position.x = pivot[0] + (1 - easeOut(t)) * 2.6
      g.rotation.y = (1 - easeOut(t)) * -1.5
    } else {
      // Never exactly zero: a zero scale has no inverse, and three warns.
      g.scale.setScalar(Math.max(0.001, easeBack(t)))
      if (kind === 'drop') g.position.y = pivot[1] + (1 - easeOut(t)) * 0.3
    }

    if (t >= 1) {
      g.position.set(...pivot)
      g.rotation.y = 0
      g.scale.setScalar(1)
      settled.current = true
    }
  })

  return (
    <group ref={group} position={pivot}>
      <group position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
    </group>
  )
}
