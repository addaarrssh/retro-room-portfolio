// No imports, so App can use it without pulling three.js into the first chunk.
let held = false
let until = 0

/** A 3D prop took this press; the stage must not treat it as "sit down". */
export function claimPress() {
  held = true
}

export function claimFor(ms = 300) {
  until = Math.max(until, performance.now() + ms)
}

export function isClaimed() {
  return held || performance.now() < until
}

if (typeof window !== 'undefined') {
  const release = () => {
    if (!held) return
    held = false
    claimFor(300) // covers the click that follows pointerup
  }
  // Capture phase runs before React's root listener, so App sees the claim.
  window.addEventListener('pointerup', release, true)
  window.addEventListener('pointercancel', release, true)
  window.addEventListener('blur', release)
}
