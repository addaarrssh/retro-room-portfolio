import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor, Preload } from '@react-three/drei'
import {
  ACESFilmicToneMapping,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
} from 'three'
import CameraRig, { VIEWS } from './CameraRig'
import RoomScene from './RoomScene'
import CRTMonitor from './CRTMonitor'
import WorldCursor from './WorldCursor'
import { SCREEN } from './layout'
import { INTRO_MS } from './timing'
import { COMPACT, TOUCH } from '../../hooks/useDevice'

/* Laptops fetch post-processing alongside the scene; phones never ask for it. */
const loadPostFX = () => import('./PostFX')
if (!COMPACT) loadPostFX()
const PostFX = lazy(loadPostFX)

/* ==========================================================================
   SceneCanvas — renderer setup, lighting rig and post.

   The look is "late evening, desk lamp on, monitor doing most of the work".
   That only reads if ambient stays low: a bright uniform ambient flattens
   every material into the same matte grey no matter how good the geometry is.
   So the budget goes into practical sources instead —

     KEY    desk lamp, warm tungsten, the only shadow caster (in DeskLamp)
     FILL   window, cold moonlight, opposite side, casts nothing
     GLOW   the monitor's own light spilling onto the keyboard (in CRTMonitor)
     BOUNCE hemisphere, very low, so undersides are not solid black

   <Environment> is a REFLECTION probe, not a light source. That distinction
   is the whole reason this room used to look like clay: at the default
   environmentIntensity of 1 the env map was supplying most of the actual
   illumination, and image-based light cannot cast a shadow — so no object had
   a dark side and nothing sat on the floor, no matter how many lights were
   added. Keeping envI low and letting the shadow-casting key carry the
   exposure is what gives every object its form. Without any env map at all,
   metal and glossy plastic have nothing to reflect and read as flat paint, so
   it still earns its place; it just must not do the lighting.
   ========================================================================== */

/* Two completely different lighting problems, not one with a slider.
   A bright room is dominated by a big soft sky source and needs almost no
   bloom; a night room is dominated by one warm practical and needs the bloom
   to sell it. Trying to serve both from one rig is what made the old scene
   read as muddy grey rather than as either. */
const LIGHTING = {
  LIGHT: {
    background: '#c8c3ba',
    fog: ['#c8c3ba', 9, 26],
    ambient: '#d0d6e8',
    ambientI: 0.12,
    hemi: ['#ffffff', '#b8bdcc', 0.12],
    keyI: 3.6,
    envI: 0.3,
    rimI: 0.9,
    exposure: 1.0,
    bloom: 0.22,
    bloomThreshold: 1.0,
    vignette: 0.18,
    contrast: 0.1,
  },
  DARK: {
    background: '#0b0b0c',
    fog: ['#0b0b0c', 7, 20],
    ambient: '#9aa0c0',
    ambientI: 0.1,
    hemi: ['#3a3850', '#12101a', 0.14],
    keyI: 0.7,
    envI: 0.35,
    rimI: 0.6,
    exposure: 1.05,
    bloom: 0.5,
    bloomThreshold: 0.8,
    vignette: 0.55,
    contrast: 0.12,
  },
  OVERHEAD: {
    background: '#d2cec6',
    fog: ['#d2cec6', 10, 28],
    ambient: '#d8dce8',
    ambientI: 0.24,
    hemi: ['#ffffff', '#a8acbc', 0.22],
    keyI: 3.6,
    envI: 0.4,
    rimI: 0.3,
    exposure: 0.9,
    bloom: 0.05,
    bloomThreshold: 0.95,
    vignette: 0.18,
    contrast: 0.06,
  },
}

/* Dev only: ?tier=high or ?tier=low pins the render tier, so each one can be
   benchmarked without the performance monitor moving it mid-measurement. */
const PIN_TIER = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('tier') : null
const DEV_Q = import.meta.env.DEV ? new URLSearchParams(window.location.search) : new URLSearchParams()
const DEV_DPR = DEV_Q.get('dpr')

const StudioEnvironment = memo(function StudioEnvironment({ isLight, envI }) {
  return (
    <Environment resolution={COMPACT ? 64 : 256} frames={1} background={false} environmentIntensity={envI}>
      <Lightformer
        intensity={isLight ? 1.0 : 2.4}
        color={isLight ? '#fff2df' : '#ffb057'}
        position={[-1.2, 1.6, 0.4]}
        scale={[1.2, 1.2, 1]}
      />
      <Lightformer
        intensity={1.6}
        color="#dfe4ec"
        position={[3.2, 1.8, 0.2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[2, 1.6, 1]}
      />
      <Lightformer
        intensity={1.1}
        color="#8ad9ff"
        position={[0, 1.3, 1.2]}
        scale={[1.6, 1.1, 1]}
      />
      <Lightformer
        intensity={isLight ? 2.2 : 0.5}
        color={isLight ? '#ffffff' : '#2a2438'}
        position={[0, 4, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[8, 8, 1]}
      />
      <Lightformer
        intensity={isLight ? 3 : 0.6}
        color="#ffffff"
        position={[-4, 2.2, 2]}
        target={[0, 1, 0]}
        scale={[1.2, 5, 1]}
      />
      <Lightformer
        intensity={isLight ? 0.5 : 0.15}
        color="#e9c9a2"
        position={[0, -1.5, 0]}
        target={[0, 1, 0]}
        scale={[8, 8, 1]}
      />
    </Environment>
  )
})

/* A saved photo reads back the canvas, and the desktop is a web layer above
   it, so the monitor used to come out black. For the one frame that is saved,
   a picture of the desktop is put on the glass. */
function SnapshotBridge({ snapRef }) {
  const scene = useThree((s) => s.scene)
  const advance = useThree((s) => s.advance)
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (!snapRef) return undefined
    snapRef.current = async () => {
      // No picture (offline, say) still saves the room.
      const map = COMPACT ? null : await new TextureLoader().loadAsync('/monitor-desktop.jpg').catch(() => null)
      if (!map) {
        advance(performance.now())
        return gl.domElement
      }
      map.colorSpace = SRGBColorSpace
      map.anisotropy = 8
      const glass = new Mesh(
        new PlaneGeometry(SCREEN.w, SCREEN.h),
        new MeshBasicMaterial({ map, toneMapped: false }),
      )
      glass.position.set(0, SCREEN.y, SCREEN.z + 0.0015)
      scene.add(glass)
      advance(performance.now())
      scene.remove(glass)
      glass.geometry.dispose()
      glass.material.dispose()
      map.dispose()
      return gl.domElement
    }
    return () => { snapRef.current = null }
  }, [snapRef, advance, gl, scene])
  return null
}

export default function SceneCanvas({
  snapRef,
  viewState,
  appearance = 'LIGHT',
  era = 'MODERN',
  lampOn = true,
  pcPower = true,
  onToggleLamp,
  onTogglePcPower,
  onMonitorClick,
  onScreenFocus,
  onHoverMonitor,
  onOpenApp,
  onHoverProp,
  pendingApp,
  onPendingHandled,
  onReady,
  entered = true,
  windowManager,
  muted,
  onToggleMute,
  onToggleAppearance,
  paused = false,
  onMounted,
}) {
  const L = LIGHTING[appearance] ?? LIGHTING.LIGHT
  const isLight = appearance === 'LIGHT'

  // Sat at the desk, post has to get out of the way: a vignette would crush
  // the corners of the desktop and bloom would smear white UI text.
  const zoomed = viewState === 'MONITOR_ZOOMED'

  /* Set once, when the visitor's machine proves it cannot hold the frame rate.

     The scene is tuned on a fast laptop, and most people who open a portfolio
     link are not on one: an office desktop with integrated graphics, a
     four-year-old ultrabook on battery. On those the two things that cost the
     most are fill rate (pixels x passes) and the post stack, so the low tier
     drops to dpr 1 and removes the composer entirely. It never climbs back —
     a scene that flips quality up and down as load changes is more distracting
     than one that settles a notch lower and stays there. */
  /* Phones start on the low tier. A mobile GPU running the post stack is how
     this scene used to arrive as a black screen, and the room without it is
     the same room. Their pixel ratio is capped at 1.5: enough that edges are
     clean on a 3x panel, and about half the pixels of dpr 2. */
  const [tier, setTier] = useState(PIN_TIER ? (PIN_TIER === 'low' ? 0 : 2) : COMPACT ? 0 : TOUCH ? 1 : 2)
  const low = tier === 0
  const [phoneDpr, setPhoneDpr] = useState(1.25)

  const [still, setStill] = useState(false)
  useEffect(() => {
    if (!zoomed) {
      setStill(false)
      return undefined
    }
    let id = 0
    const settle = () => {
      window.clearTimeout(id)
      id = window.setTimeout(() => setStill(true), 1200)
    }
    settle()
    /* A resize moves the camera and the DOM desktop. With rendering paused
       only one stale frame was drawn, which threw the desktop off the glass
       and left the monitor black. Wake up, then settle again. */
    const wake = () => {
      setStill(false)
      settle()
    }
    window.addEventListener('resize', wake)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('resize', wake)
    }
  }, [zoomed])
  const decline = () => {
    setTier((t) => Math.max(0, t - 1))
    if (COMPACT) setPhoneDpr(1.25)
  }

  return (
    <Canvas
      dpr={DEV_DPR ? Number(DEV_DPR) : COMPACT ? [1, phoneDpr] : tier === 2 ? [1, 1.5] : 1}
      frameloop={paused ? 'never' : still ? 'demand' : 'always'}
      shadows={{ type: PCFShadowMap }}
      gl={{
        antialias: !COMPACT,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        preserveDrawingBuffer: false,
      }}
      camera={{
        position: VIEWS.ROOM.position,
        fov: 34,
        near: 0.05,
        far: 60,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        onMounted?.()
      }}
    >
      <ToneExposure value={L.exposure} />
      <color attach="background" args={[L.background]} />
      <fog attach="fog" args={L.fog} />

      {/* NOTE: do not reintroduce drei's <SoftShadows> here.
          It patches three's shadow shader with a PCSS implementation that
          three r185 has outgrown: r185 defines vogelDiskSample() itself (so
          the injection redefines it — "function already has a body") and its
          shadow maps are now depth textures, so the injected
          unpackRGBAToDepth(texture2D(shadowMap, …)) no longer type-checks.
          The result is that EVERY MeshStandardMaterial and
          MeshPhysicalMaterial fails to compile and the room renders empty
          white — which is exactly what it was doing.
          r185's built-in PCF already does Vogel-disk soft shadows, so the
          softness comes for free from shadow-radius on the light. */}
      {/* ------------------------------------------------------------ lights */}
      <ambientLight color={L.ambient} intensity={L.ambientI} />
      <hemisphereLight args={L.hemi} />

      {/* Cold rim from the window side, opposite the key. */}
      <directionalLight position={[-4.2, 3.4, -2.6]} color="#dfe4ec" intensity={L.rimI} />

      <directionalLight
        position={[3.4, 5.4, 3.6]}
        color={isLight ? '#ffffff' : '#c9d4f0'}
        intensity={L.keyI}
        castShadow
        shadow-mapSize={COMPACT ? [512, 512] : low ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
        // Softness comes from the radius; r185's PCF does the Vogel disk.
        shadow-radius={COMPACT ? 1.2 : 2.2}
        /* Fitted to the furniture (plant to chair, ~4.4m) rather than an 8m
           square: the same 2048 map now spends ~2.5mm per texel instead of
           4mm, which is the difference between a mug having a shadow and a
           mug having a smudge. */
        shadow-camera-left={-2.9}
        shadow-camera-right={2.9}
        shadow-camera-top={2.9}
        shadow-camera-bottom={-2.9}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
      />

      <Suspense fallback={null}>
        <StudioEnvironment isLight={isLight} envI={L.envI} />

        <RoomScene
          viewState={viewState}
          appearance={appearance}
          onToggleAppearance={onToggleAppearance}
          era={era}
          lampOn={lampOn}
          pcPower={pcPower}
          onToggleLamp={onToggleLamp}
          onTogglePcPower={onTogglePcPower}
          onOpenApp={onOpenApp}
          onHoverProp={onHoverProp}
          muted={muted}
          entered={entered}
        />
        {/* WorldCursor is unmounted. It drew a glowing blue orb on a plane in
            front of the desk that tracked the pointer, carried its own point
            light, and swapped to a cyan cone near the screen. On an empty grey
            sweep it read as a rendering artefact — a small blue dot floating in
            the middle of nothing — and it was the only saturated colour in the
            room view. It also ran a raycast every single frame to place it. */}

        <CRTMonitor
          viewState={viewState}
          onClick={onMonitorClick}
          windowManager={windowManager}
          muted={muted}
          onToggleMute={onToggleMute}
          appearance={appearance}
          onToggleAppearance={onToggleAppearance}
          era={era}
          pendingApp={pendingApp}
          onPendingHandled={onPendingHandled}
          onScreenFocus={onScreenFocus}
          entered={entered}
          onHoverMonitor={onHoverMonitor}
        />

        {/* Compile every material up front so the first camera move does not
            stutter while shaders build. */}
        {!COMPACT && <Preload all />}
        <ReadySignal onReady={onReady} />
      </Suspense>

      <CameraRig viewState={viewState} entered={entered} />

      {!low && (
        <Suspense fallback={null}>
          <PostFX L={L} zoomed={zoomed} />
        </Suspense>
      )}

      <StaticShadows token={`${appearance}|${era}|${lampOn}|${low}`} entered={entered} />
      {entered && !still && !paused && !PIN_TIER && (
        <PerformanceMonitor
          ms={300}
          iterations={6}
          bounds={(refreshrate) => (refreshrate < 40 ? [24, 29] : [38, 55])}
          onDecline={decline}
        />
      )}
      <SnapshotBridge snapRef={snapRef} />
    </Canvas>
  )
}

/**
 * Renders the shadow map a few times, then stops.
 *
 * Nothing that casts a shadow in this room moves: the desk, the chair and the
 * machine are fixed and so is the light. three.js does not know that, so by
 * default it re-renders every caster into the shadow map on every frame —
 * for this scene that was roughly a third of all draw calls, spent redrawing
 * an identical image sixty times a second. Freezing it is the single largest
 * saving available here and costs nothing visible.
 *
 * `token` is anything that changes what the shadows should look like
 * (appearance, era, the lamp). When it changes the map is refreshed for a
 * short burst — a burst rather than one frame because materials and generated
 * textures finish compiling over the first several frames, and a map captured
 * on frame one can be missing objects that had not drawn yet.
 */
function StaticShadows({ token, entered }) {
  const gl = useThree((s) => s.gl)
  const pending = useRef(0)

  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [gl])

  useEffect(() => {
    pending.current = 45
  }, [token])

  /* The furniture moves once, during the reveal, so its shadows have to. */
  const movingUntil = useRef(0)
  useEffect(() => {
    if (entered) movingUntil.current = performance.now() + INTRO_MS + 400
  }, [entered])

  useFrame(() => {
    if (pending.current > 0 || performance.now() < movingUntil.current) {
      pending.current = Math.max(pending.current - 1, 2 * (performance.now() < movingUntil.current))
      gl.shadowMap.needsUpdate = true
    }
  })

  return null
}

/** Exposure lives on the renderer, so it needs applying imperatively. */
function ToneExposure({ value }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    gl.toneMappingExposure = value
  }, [gl, value])
  return null
}

/**
 * Tells App the first real frame has landed.
 *
 * onReady is read through a ref rather than listed in the deps: App passes a
 * fresh arrow function on every render, so depending on it meant the pending
 * rAF was cancelled and rescheduled on each re-render — on a busy startup it
 * could be cancelled indefinitely and the loading screen would never lift.
 */
function ReadySignal({ onReady }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const advance = useThree((s) => s.advance)
  const latest = useRef(onReady)
  latest.current = onReady

  /* Scene budget probe, dev only. Draw calls scale with mesh count and again
     with every shadow caster, so these two numbers are the ones to watch when
     the frame rate drops. Call __perf() from the console. */
  useEffect(() => {
    if (!gl || !import.meta.env.DEV) return
    /* Real cost of one whole frame (scene, shadows, post), in ms. rAF cannot
       tell you this: it reports the display's refresh interval. This draws
       frames back to back and waits for the GPU to finish each one. */
    window.__bench = (n = 40) => {
      const ctx = gl.getContext()
      const px = new Uint8Array(4)
      const t0 = performance.now()
      for (let i = 0; i < n; i++) {
        advance(performance.now(), true)
        ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, px)
      }
      return +((performance.now() - t0) / n).toFixed(2)
    }
    window.__perf = () => {
      let meshes = 0
      let shadowCasters = 0
      let lights = 0
      let shadowLights = 0
      scene.traverse((o) => {
        if (o.isMesh) {
          meshes++
          if (o.castShadow) shadowCasters++
        }
        if (o.isLight) {
          lights++
          if (o.castShadow) shadowLights++
        }
      })
      return {
        framesRendered: gl.info.render.frame,
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        programs: gl.info.programs?.length,
        dpr: gl.getPixelRatio(),
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        meshes,
        shadowCasters,
        lights,
        shadowLights,
      }
    }
  }, [gl, scene, advance])

  useEffect(() => {
    if (!gl) return undefined
    const fire = () => latest.current?.()
    let raf1 = 0
    let raf2 = 0
    // Two frames: one to flush the first render, one to be sure it painted.
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(fire)
    })
    // Fallback for throttled or backgrounded tabs where rAF may never run.
    const timeout = window.setTimeout(fire, 2500)
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      window.clearTimeout(timeout)
    }
  }, [gl])

  return null
}
