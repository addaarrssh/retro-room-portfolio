/* Where Peanut may stand. World XZ, axis-aligned approximations of the props
   placed in RoomScene.jsx. If a prop moves, move its entry here. */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

const SLAB = { minX: -1.15, maxX: 1.15, minZ: -0.58, maxZ: 0.62 }

// Solid: [minX, maxX, minZ, maxZ]
const DESK_RECTS = [
  [-0.5, 0.5, -0.5, 0.12],    // base unit + monitor
  [-0.5, 0.46, 0.23, 0.6],    // keyboard
  [0.68, 0.82, 0.31, 0.52],   // mouse
  [0.9, 1.14, -0.52, -0.14],  // lever-arch files
  [-1.1, -0.64, -0.5, -0.12], // letter trays
  [-1.1, -0.82, 0.14, 0.52],  // notebook + pen
]

// Solid: [x, z, radius]
const DESK_CIRCLES = [
  [0.74, -0.02, 0.11], // mug + coaster
  [0.8, -0.4, 0.07],   // brass lamp base
]

// Flat things he stands ON: [minX, maxX, minZ, maxZ, height]
const DESK_FLATS = [
  [-0.83, -0.61, -0.08, 0.22, 0.031], // printout stack
  [0.56, 1.0, 0.2, 0.56, 0.0065],     // mouse pad
]

const FLOOR = { minX: -2.2, maxX: 2.2, minZ: -0.6, maxZ: 2.1 }
const DESK_FRONT = 0.66
const FLOOR_CIRCLES = [
  [1.78, 1.0, 0.42],   // chair base
  [-1.78, -0.2, 0.26], // planter
]

function pushOut(p, r, rects, circles) {
  for (let pass = 0; pass < 6; pass++) {
    let moved = false
    for (const [x0, x1, z0, z1] of rects) {
      const a = x0 - r
      const b = x1 + r
      const c = z0 - r
      const d = z1 + r
      if (p.x <= a || p.x >= b || p.z <= c || p.z >= d) continue
      const m = Math.min(p.x - a, b - p.x, p.z - c, d - p.z)
      if (m === p.x - a) p.x = a
      else if (m === b - p.x) p.x = b
      else if (m === p.z - c) p.z = c
      else p.z = d
      moved = true
    }
    for (const [cx, cz, cr] of circles) {
      const dx = p.x - cx
      const dz = p.z - cz
      const dist = Math.hypot(dx, dz)
      const min = cr + r
      if (dist >= min) continue
      if (dist < 1e-5) p.x = cx + min
      else {
        p.x = cx + (dx / dist) * min
        p.z = cz + (dz / dist) * min
      }
      moved = true
    }
    if (!moved) return true
  }
  return false
}

export const onDeskSlab = (x, z) =>
  x >= SLAB.minX && x <= SLAB.maxX && z >= SLAB.minZ && z <= SLAB.maxZ

export function deskHeightAt(x, z) {
  for (const [x0, x1, z0, z1, h] of DESK_FLATS) {
    if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return h
  }
  return 0
}

/** Nearest free spot on the desk, or null (caller keeps the last good one). */
export function resolveDesk(x, z, r = 0.1) {
  const m = 0.06
  const p = {
    x: clamp(x, SLAB.minX + m, SLAB.maxX - m),
    z: clamp(z, SLAB.minZ + m, SLAB.maxZ - m),
  }
  if (!pushOut(p, r, DESK_RECTS, DESK_CIRCLES)) return null
  const inside =
    p.x >= SLAB.minX + m &&
    p.x <= SLAB.maxX - m &&
    p.z >= SLAB.minZ + m &&
    p.z <= SLAB.maxZ - m
  return inside ? p : null
}

export function resolveFloor(x, z, r = 0.16) {
  const p = {
    x: clamp(x, FLOOR.minX, FLOOR.maxX),
    z: clamp(z, FLOOR.minZ, FLOOR.maxZ),
  }
  // Under or behind the desk he is hidden by the pedestal: bring him out front.
  if (Math.abs(p.x) < SLAB.maxX + r && p.z < DESK_FRONT + r) p.z = DESK_FRONT + r
  if (!pushOut(p, r, [], FLOOR_CIRCLES)) return null
  p.x = clamp(p.x, FLOOR.minX, FLOOR.maxX)
  p.z = clamp(p.z, FLOOR.minZ, FLOOR.maxZ)
  return p
}
