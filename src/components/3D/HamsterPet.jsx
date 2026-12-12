import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { DESK_TOP } from './layout'
import {
  DEFAULT_FUR_COUNT,
  animUniforms,
  applyBodyFurShader,
  configurePeanut,
  createFurCoat,
  ensureFurAttribute,
  updateFacialParts,
} from './fur-and-anim'

let audioCtx = null
function playSqueak(pitch = 1) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)()
    const t = audioCtx.currentTime
    const o = audioCtx.createOscillator()
    const g = audioCtx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(1850 * pitch, t)
    o.frequency.exponentialRampToValueAtTime(2650 * pitch, t + 0.08)
    o.frequency.exponentialRampToValueAtTime(1500 * pitch, t + 0.16)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    o.connect(g).connect(audioCtx.destination)
    o.start(t)
    o.stop(t + 0.2)
  } catch {
    // Ignore autoplay restrictions before first gesture
  }
}

function makeHeartTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  ctx.font = '52px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ff6b8a'
  ctx.fillText('♥', 32, 36)
  return new THREE.CanvasTexture(c)
}

const DESK_BOUNDS = { minX: -1.04, maxX: 1.04, minZ: -0.48, maxZ: 0.52 }
const GROUND_BOUNDS = { minX: -2.2, maxX: 2.2, minZ: -0.6, maxZ: 2.1 }
const DESK_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DESK_TOP)
const GROUND_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const _hitPt = new THREE.Vector3()

export default function HamsterPet({
  position = [-0.55, 0, 0.68],
  baseYaw = 0.42,
  scale = 0.16,
  onHoverProp,
}) {
  const gltf = useGLTF('/models/peanut-hamster.glb')
  const outerRef = useRef()
  const pivotRef = useRef()
  const fxGroupRef = useRef()
  const ringRef = useRef()

  const stRef = useRef({
    t: 0,
    anchorX: position[0],
    anchorY: position[1],
    anchorZ: position[2],
    targetSurfaceY: position[1],
    curScale: position[1] >= DESK_TOP - 0.05 ? 0.125 : scale,
    targetScale: position[1] >= DESK_TOP - 0.05 ? 0.125 : scale,
    carrying: false,
    hovered: false,
    x: 0,
    z: 0,
    yaw: baseYaw,
    hopY: 0,
    vy: 0,
    squash: 0,
    wiggleT: 0,
    cheekPuff: 0,
    chewT: 0,
    nextBlink: 2.0,
    blinkT: 0,
    nextTwitch: 1.5,
    twitchT: 0,
    curYaw: 0,
    curPitch: 0,
    curTilt: 0,
    walkPhase: 0,
    roamGoal: null,
    roamWait: 2.5,
    rearT: 0,
    shakeT: 0,
    nextIdleTrick: 7.0,
    hearts: [],
    seeds: [],
  })

  const heartTex = useMemo(() => makeHeartTexture(), [])
  const seedGeo = useMemo(() => new THREE.SphereGeometry(0.055, 14, 10), [])
  const seedMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: 0x3b2f2a, roughness: 0.55 }),
    []
  )

  const { model, boxMinY } = useMemo(() => {
    const cloned = gltf.scene.clone(true)
    let bodyMesh = null
    let furBase = null

    cloned.traverse((obj) => {
      if (!obj.isMesh) return
      obj.raycast = () => {}
      obj.castShadow = true
      obj.receiveShadow = true
      if (obj.name.startsWith('Whisker_') || obj.material?.name === 'PeanutWhiskerMat') {
        obj.material = new THREE.MeshStandardMaterial({
          color: 0xfffaf2,
          roughness: 0.32,
          transparent: true,
          opacity: 0.88,
        })
        obj.castShadow = false
        obj.receiveShadow = false
      } else if (obj.name === 'FurBase') {
        furBase = obj
        obj.receiveShadow = false
        obj.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
      } else if (obj.geometry?.attributes?.color && (obj.name === 'Body' || obj.material?.name === 'PeanutFurMat')) {
        ensureFurAttribute(obj.geometry)
        obj.material = applyBodyFurShader(obj.material)
        bodyMesh = obj
      }
    })

    configurePeanut(cloned)

    let furMesh = null
    if (bodyMesh && bodyMesh.parent) {
      furMesh = createFurCoat(bodyMesh, {
        count: 10,
        receiveShadow: false,
        shellGeometry: furBase ? furBase.geometry : null,
        shadowCaster: furBase,
      })
      furMesh.raycast = () => {}
      if (furBase) bodyMesh.castShadow = false
      bodyMesh.parent.add(furMesh)
    }

    const box = new THREE.Box3().setFromObject(cloned)
    return { model: cloned, boxMinY: box.min.y, furMesh }
  }, [gltf])

  useEffect(() => {
    function placeDown() {
      const st = stRef.current
      if (!st.carrying) return
      st.carrying = false
      st.anchorY = st.targetSurfaceY
      st.targetScale = st.targetSurfaceY >= DESK_TOP - 0.05 ? 0.125 : scale
      st.squash = 0.22
      st.roamGoal = null
      st.roamWait = 2.0
      playSqueak(1.08)
      document.body.style.cursor = st.hovered ? 'pointer' : 'auto'
      onHoverProp?.(
        st.hovered
          ? { label: 'Peanut 🐹', hint: 'Click to pet · Right-click for seed · Press C to carry' }
          : null
      )
    }

    function onKeyDown(e) {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return
      if (e.key === 'c' || e.key === 'C') {
        const st = stRef.current
        if (st.carrying) {
          placeDown()
        } else {
          st.carrying = true
          st.targetSurfaceY = st.anchorY
          st.anchorX += st.x
          st.anchorZ += st.z
          st.x = 0
          st.z = 0
          st.roamGoal = null
          st.rearT = 0
          playSqueak(1.28)
          document.body.style.cursor = 'grabbing'
          onHoverProp?.({
            label: 'Carrying Peanut 🐹',
            hint: 'Move mouse over table or ground · Click or press C to place',
          })
        }
      } else if (e.key === 'Escape' && stRef.current.carrying) {
        placeDown()
      }
    }

    let downX = 0
    let downY = 0
    let justPlacedUntil = 0
    function onPointerDown(e) {
      if (!stRef.current.carrying) return
      downX = e.clientX
      downY = e.clientY
    }
    function onPointerUp(e) {
      if (!stRef.current.carrying) return
      if (e.button !== 0) return
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      justPlacedUntil = performance.now() + 300
      window.__hamsterConsumeClick = justPlacedUntil
      placeDown()
    }
    function onClickCapture(e) {
      if (stRef.current.carrying || performance.now() < justPlacedUntil) {
        e.stopPropagation()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('pointerup', onPointerUp, true)
    window.addEventListener('click', onClickCapture, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('pointerup', onPointerUp, true)
      window.removeEventListener('click', onClickCapture, true)
      stRef.current.carrying = false
      window.__hamsterConsumeClick = 0
      document.body.style.cursor = 'auto'
      model.traverse((obj) => {
        if (!obj.isMesh) return
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose())
        else obj.material?.dispose()
      })
      if (furMesh) {
        furMesh.children[0]?.geometry?.dispose()
      }
      heartTex.dispose()
      seedGeo.dispose()
      seedMat.dispose()
    }
  }, [model, furMesh, heartTex, seedGeo, seedMat, scale, onHoverProp])

  function spawnHearts(n = 5) {
    if (!fxGroupRef.current) return
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true }))
      s.position.set(stRef.current.x + (Math.random() - 0.5) * 0.06, 0.13, stRef.current.z + 0.03)
      s.scale.setScalar(0.030 + Math.random() * 0.014)
      fxGroupRef.current.add(s)
      stRef.current.hearts.push({
        s,
        v: new THREE.Vector3((Math.random() - 0.5) * 0.07, 0.11 + Math.random() * 0.07, (Math.random() - 0.5) * 0.04),
        life: 1.2,
      })
    }
  }

  function dropSeed() {
    if (!fxGroupRef.current) return
    const m = new THREE.Mesh(seedGeo, seedMat)
    m.scale.set(0.11, 0.08, 0.22)
    m.castShadow = true
    m.position.set(
      THREE.MathUtils.clamp(stRef.current.x + (Math.random() - 0.5) * 0.12, -0.11, 0.11),
      0.24,
      THREE.MathUtils.clamp(stRef.current.z + 0.06 + Math.random() * 0.05, -0.08, 0.10)
    )
    fxGroupRef.current.add(m)
    stRef.current.seeds.push({ m, vy: 0, landed: 0 })
  }

  function handlePet(e) {
    e.stopPropagation()
    window.__hamsterConsumeClick = performance.now() + 300
    const st = stRef.current
    if (st.carrying) return
    if (st.hopY === 0) st.vy = 0.50
    st.wiggleT = 0.85
    spawnHearts(5)
    playSqueak(1 + Math.random() * 0.2)
  }

  function handleSeed(e) {
    e.stopPropagation()
    e.nativeEvent?.preventDefault?.()
    if (stRef.current.carrying) return
    dropSeed()
  }

  useFrame((rootState, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const st = stRef.current
    st.t += dt
    animUniforms.uTime.value = st.t

    // Carry mode: follow raycast onto table (DESK_TOP) or ground (0)
    if (st.carrying) {
      rootState.raycaster.setFromCamera(rootState.pointer, rootState.camera)
      const ray = rootState.raycaster.ray
      let hitSurfaceY = st.targetSurfaceY
      let targetX = st.anchorX
      let targetZ = st.anchorZ
      let found = false

      if (ray.intersectPlane(DESK_PLANE, _hitPt)) {
        if (
          _hitPt.x >= DESK_BOUNDS.minX &&
          _hitPt.x <= DESK_BOUNDS.maxX &&
          _hitPt.z >= DESK_BOUNDS.minZ &&
          _hitPt.z <= DESK_BOUNDS.maxZ
        ) {
          targetX = _hitPt.x
          targetZ = _hitPt.z
          hitSurfaceY = DESK_TOP
          found = true
        }
      }
      if (!found && ray.intersectPlane(GROUND_PLANE, _hitPt)) {
        targetX = THREE.MathUtils.clamp(_hitPt.x, GROUND_BOUNDS.minX, GROUND_BOUNDS.maxX)
        targetZ = THREE.MathUtils.clamp(_hitPt.z, GROUND_BOUNDS.minZ, GROUND_BOUNDS.maxZ)
        hitSurfaceY = 0
        found = true
      }

      if (found) {
        st.targetSurfaceY = hitSurfaceY
        const followK = Math.min(1, dt * 14)
        st.anchorX += (targetX - st.anchorX) * followK
        st.anchorZ += (targetZ - st.anchorZ) * followK
        st.targetScale = hitSurfaceY >= DESK_TOP - 0.05 ? 0.125 : scale
      }
      const hoverLift = 0.055 + Math.sin(st.t * 6) * 0.008
      st.anchorY += (st.targetSurfaceY + hoverLift - st.anchorY) * Math.min(1, dt * 14)
    } else {
      st.anchorY += (st.targetSurfaceY - st.anchorY) * Math.min(1, dt * 14)
    }

    st.curScale += (st.targetScale - st.curScale) * Math.min(1, dt * 10)
    const groundOffsetY = -boxMinY * st.curScale

    if (outerRef.current) {
      outerRef.current.position.set(st.anchorX, st.anchorY, st.anchorZ)
    }
    if (furMesh?.setQuality && outerRef.current) {
      const camDist = rootState.camera.position.distanceTo(outerRef.current.position)
      furMesh.setQuality(camDist > 2.0 ? 0.5 : 1)
    }
    if (ringRef.current) {
      ringRef.current.visible = st.carrying
      if (st.carrying) {
        ringRef.current.position.set(0, st.targetSurfaceY - st.anchorY + 0.003, 0)
        const pulse = 1 + Math.sin(st.t * 7) * 0.08
        ringRef.current.scale.setScalar(pulse)
      }
    }

    // Hop + squash
    if (st.hopY > 0 || st.vy > 0) {
      st.vy -= 2.8 * dt
      st.hopY += st.vy * dt
      if (st.hopY <= 0) {
        st.hopY = 0
        st.vy = 0
        st.squash = 0.18
      }
    }
    st.wiggleT = Math.max(0, st.wiggleT - dt)
    const wiggleRot = st.wiggleT > 0 ? Math.sin(st.t * 28) * 0.10 * Math.min(1, st.wiggleT) : 0
    st.squash = Math.max(0, st.squash - dt * 1.5)

    // Walk toward seed or gentle local roam (paused while carrying or hovered)
    let targetX = null
    let targetZ = null
    const landedSeed = st.seeds.find((s) => s.landed > 0)
    if (!st.carrying) {
      if (landedSeed) {
        targetX = landedSeed.m.position.x
        targetZ = landedSeed.m.position.z
      } else if (st.hovered) {
        st.roamGoal = null
      } else if (st.roamGoal) {
        targetX = st.roamGoal.x
        targetZ = st.roamGoal.z
      } else {
        st.roamWait -= dt
        if (st.roamWait <= 0) {
          const isDesk = st.targetSurfaceY >= DESK_TOP - 0.05
          st.roamGoal = {
            x: (Math.random() - 0.5) * (isDesk ? 0.10 : 0.24),
            z: (Math.random() - 0.5) * (isDesk ? 0.08 : 0.18),
          }
          st.roamWait = 3.5 + Math.random() * 4.5
        }
      }
    }

    let walking = false
    if (!st.carrying && targetX !== null && targetZ !== null && st.rearT <= 0) {
      const dx = targetX - st.x
      const dz = targetZ - st.z
      const dist = Math.hypot(dx, dz)
      if (dist > 0.025) {
        walking = true
        const goalYaw = Math.atan2(dx, dz)
        let diff = goalYaw - st.yaw
        while (diff > Math.PI) diff -= Math.PI * 2
        while (diff < -Math.PI) diff += Math.PI * 2
        st.yaw += diff * Math.min(1, dt * 5)
        animUniforms.uTurn.value = THREE.MathUtils.clamp(diff * 0.6, -0.5, 0.5)
        const speed = landedSeed ? 0.14 : 0.07
        const step = Math.min(dist, speed * dt)
        st.x += (dx / dist) * step
        st.z += (dz / dist) * step
        st.walkPhase += dt * (landedSeed ? 16 : 11)
      } else {
        animUniforms.uTurn.value *= Math.max(0, 1 - dt * 6)
        if (landedSeed) {
          fxGroupRef.current?.remove(landedSeed.m)
          const idx = st.seeds.indexOf(landedSeed)
          if (idx !== -1) st.seeds.splice(idx, 1)
          st.cheekPuff = Math.min(st.cheekPuff + 0.3, 1.0)
          st.chewT = 1.2
          playSqueak(1.3)
        } else {
          st.roamGoal = null
        }
      }
    } else {
      animUniforms.uTurn.value *= Math.max(0, 1 - dt * 6)
    }

    // 4-paw gait (also gentle air-kick while carried)
    if (st.carrying) {
      const p = st.t * 14
      animUniforms.uPawSwing.value.set(
        Math.sin(p) * 0.07,
        Math.sin(p + Math.PI) * 0.07,
        Math.sin(p + Math.PI) * 0.06,
        Math.sin(p) * 0.06
      )
      animUniforms.uPawLift.value.set(0.03, 0.03, 0.02, 0.02)
    } else if (walking) {
      const p = st.walkPhase
      animUniforms.uPawSwing.value.set(
        Math.sin(p) * 0.09,
        Math.sin(p + Math.PI) * 0.09,
        Math.sin(p + Math.PI) * 0.08,
        Math.sin(p) * 0.08
      )
      animUniforms.uPawLift.value.set(
        Math.max(0, Math.cos(p)) * 0.05,
        Math.max(0, Math.cos(p + Math.PI)) * 0.05,
        Math.max(0, Math.cos(p + Math.PI)) * 0.04,
        Math.max(0, Math.cos(p)) * 0.04
      )
    } else {
      animUniforms.uPawSwing.value.multiplyScalar(Math.max(0, 1 - dt * 8))
      animUniforms.uPawLift.value.multiplyScalar(Math.max(0, 1 - dt * 8))
    }

    // Occasional cute idle stand-up or fur shake
    st.nextIdleTrick -= dt
    if (st.nextIdleTrick <= 0 && !walking && st.seeds.length === 0) {
      if (Math.random() < 0.55) st.rearT = 1.8
      else st.shakeT = 0.75
      st.nextIdleTrick = 9.0 + Math.random() * 8.0
    }
    st.rearT = Math.max(0, st.rearT - dt)
    st.shakeT = Math.max(0, st.shakeT - dt)
    const rearGoal = st.carrying
      ? 0.08
      : st.rearT > 0
      ? Math.sin(Math.min(1, st.rearT / 0.5) * Math.PI * 0.5) * 0.35
      : st.hovered
      ? 0.18
      : 0
    animUniforms.uRear.value += (rearGoal - animUniforms.uRear.value) * Math.min(1, dt * 6)
    animUniforms.uShake.value = st.shakeT > 0 ? Math.sin(st.t * 42) * 0.8 : 0

    if (pivotRef.current) {
      pivotRef.current.position.set(st.x, groundOffsetY + st.hopY, st.z)
      pivotRef.current.rotation.y = st.yaw + wiggleRot
      pivotRef.current.rotation.z = wiggleRot * 0.4 + (st.carrying ? Math.sin(st.t * 7) * 0.05 : 0)
      pivotRef.current.scale.set(
        st.curScale * (1 + st.squash * 0.35),
        st.curScale * (1 - st.squash * 0.7),
        st.curScale * (1 + st.squash * 0.35)
      )
    }

    // Breathing
    animUniforms.uBreath.value = Math.sin(st.t * 2.8) * 0.5 + 0.5

    // Pointer tracking
    let targetYaw = rootState.pointer.x * 0.32
    let targetPitch = -rootState.pointer.y * 0.16
    let targetTilt = -rootState.pointer.x * 0.12 + Math.sin(st.t * 0.65) * 0.04
    if (st.seeds[0]) {
      targetPitch = 0.25
    }
    const k = Math.min(1, dt * 6)
    st.curYaw += (targetYaw - st.curYaw) * k
    st.curPitch += (targetPitch - st.curPitch) * k
    st.curTilt += (targetTilt - st.curTilt) * k
    animUniforms.uHeadYaw.value = st.curYaw
    animUniforms.uHeadPitch.value = st.curPitch
    animUniforms.uHeadTilt.value = st.curTilt

    // Nose sniff (extra active when hovering or around seeds)
    const sniffing = st.hovered || st.carrying || Math.sin(st.t * 0.85) > 0.2 || st.seeds.length > 0
    animUniforms.uNoseSniff.value = sniffing ? Math.max(0, Math.sin(st.t * 26)) : 0

    // Ear twitch
    st.nextTwitch -= dt
    if (st.nextTwitch <= 0) {
      st.twitchT = 0.28
      st.nextTwitch = 2.0 + Math.random() * 3.8
    }
    st.twitchT -= dt
    animUniforms.uEarTwitch.value = st.twitchT > 0 ? Math.sin(st.t * 44) * 0.85 : 0

    // Cheeks
    st.cheekPuff = Math.max(0, st.cheekPuff - dt * 0.04)
    st.chewT = Math.max(0, st.chewT - dt)
    animUniforms.uCheekPuff.value = st.cheekPuff
    animUniforms.uChew.value = st.chewT > 0 ? Math.sin(st.t * 30) : 0

    // Blink
    st.nextBlink -= dt
    if (st.nextBlink <= 0) {
      st.blinkT = 0.14
      st.nextBlink = 2.2 + Math.random() * 3.0
    }
    st.blinkT -= dt
    const blinkAmount = st.blinkT > 0 ? Math.sin((st.blinkT / 0.14) * Math.PI) : 0
    animUniforms.uBlink.value = blinkAmount

    updateFacialParts(model, {
      yaw: st.curYaw,
      pitch: st.curPitch,
      tilt: st.curTilt,
      blink: blinkAmount,
      noseSniff: animUniforms.uNoseSniff.value,
      cheekPuff: st.cheekPuff,
      chew: animUniforms.uChew.value,
      time: st.t,
    })

    // Hearts
    for (let i = st.hearts.length - 1; i >= 0; i--) {
      const hp = st.hearts[i]
      hp.s.position.addScaledVector(hp.v, dt)
      hp.life -= dt
      hp.s.material.opacity = Math.max(0, hp.life / 1.2)
      if (hp.life <= 0) {
        fxGroupRef.current?.remove(hp.s)
        hp.s.material.dispose()
        st.hearts.splice(i, 1)
      }
    }

    // Seeds falling
    for (let i = 0; i < st.seeds.length; i++) {
      const s = st.seeds[i]
      if (!s.landed) {
        s.vy -= 1.6 * dt
        s.m.position.y += s.vy * dt
        s.m.rotation.x += dt * 5
        if (s.m.position.y <= 0.004) {
          s.m.position.y = 0.004
          s.landed = 0.001
        }
      } else {
        s.landed += dt
      }
    }
  })

  return (
    <group ref={outerRef} position={position}>
      <group ref={pivotRef} position={[0, -boxMinY * stRef.current.curScale, 0]} scale={stRef.current.curScale}>
        <primitive object={model} />
      </group>
      <mesh
        position={[0, 0.08, 0]}
        onPointerDown={(e) => {
          e.stopPropagation()
          window.__hamsterConsumeClick = performance.now() + 300
        }}
        onClick={handlePet}
        onContextMenu={handleSeed}
        onPointerOver={(e) => {
          e.stopPropagation()
          stRef.current.hovered = true
          document.body.style.cursor = stRef.current.carrying ? 'grabbing' : 'pointer'
          onHoverProp?.(
            stRef.current.carrying
              ? { label: 'Carrying Peanut 🐹', hint: 'Move over table or ground · Click or press C to place' }
              : { label: 'Peanut 🐹', hint: 'Click to pet · Right-click for seed · Press C to carry' }
          )
        }}
        onPointerOut={() => {
          stRef.current.hovered = false
          if (!stRef.current.carrying) {
            document.body.style.cursor = 'auto'
            onHoverProp?.(null)
          }
        }}
      >
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.065, 0.088, 32]} />
        <meshBasicMaterial color="#e8a862" transparent opacity={0.65} depthWrite={false} />
      </mesh>
      <group ref={fxGroupRef} />
    </group>
  )
}

useGLTF.preload('/models/peanut-hamster.glb')
