import { useEffect, useRef } from 'react'

/* ==========================================================================
   LoadingScreen: the bridge between React and the boot screen.

   The boot screen itself (the 3D monitor, its progress, its tilt) lives in
   index.html and is running before this file has downloaded. This component
   draws nothing. It tells that screen what has really finished, and when the
   room is ready the monitor there turns to face the camera and the room's own
   camera takes over from that exact frame.
   ========================================================================== */

const STUB = { stage() {}, ready() {}, remove() {}, leave: (reveal, done) => { reveal?.(); done?.() } }
const boot = () => (typeof window !== 'undefined' && window.__boot) || STUB

/* How many of the five steps are finished at each stage App reports. */
const STAGE_DONE = { app: 2, engine: 3, scene: 4 }

/* How long "Ready" stays up before the room takes over. */
const HOLD_MS = 550

export function removeBootShell() {
  boot().remove()
}

export default function LoadingScreen({ ready, stage = 'app', onEnter, onGone }) {
  const cb = useRef({ onEnter, onGone })
  cb.current = { onEnter, onGone }
  const left = useRef(false)

  useEffect(() => {
    if (!ready) boot().stage(STAGE_DONE[stage] ?? 2)
  }, [stage, ready])

  useEffect(() => {
    if (!ready) return undefined
    boot().ready()

    const go = () => {
      if (left.current) return
      left.current = true
      boot().leave(
        () => cb.current.onEnter(),
        () => cb.current.onGone?.(),
      )
    }

    // Hold for a beat, then go. A key or a tap skips the hold.
    const id = setTimeout(go, HOLD_MS)
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault()
        go()
      }
    }
    const el = document.getElementById('boot')
    const onTap = (e) => {
      if (!e.target.closest?.('a')) go()
    }
    window.addEventListener('keydown', onKey)
    el?.addEventListener('click', onTap)
    return () => {
      clearTimeout(id)
      window.removeEventListener('keydown', onKey)
      el?.removeEventListener('click', onTap)
    }
  }, [ready])

  return null
}
