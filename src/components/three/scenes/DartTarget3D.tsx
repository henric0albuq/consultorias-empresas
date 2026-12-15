import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../../../lib/gsap'
import styles from './DartTarget3D.module.css'

const TARGET_ROT_Y_DEG = 55
const TARGET_ROT_X_DEG = -6
const TARGET_ROT_Z_DEG = 2
const DART_EXTRA_TILT_DEG = 8
const DART_LENGTH = 1.6
const TARGET_RADIUS = 1.4
const TARGET_DEPTH = 0.45

const radians = (degrees: number) => THREE.MathUtils.degToRad(degrees)

type Props = {
  className?: string
  height?: number | string
}

function StaticTarget() {
  return (
    <svg className={styles.fallback} viewBox="0 0 520 380" role="presentation">
      <ellipse cx="227" cy="333" rx="150" ry="19" fill="#001257" opacity=".13" />
      <ellipse cx="182" cy="187" rx="99" ry="140" fill="#001257" />
      <ellipse cx="204" cy="187" rx="84" ry="137" fill="#002DB3" />
      <ellipse cx="204" cy="187" rx="72" ry="119" fill="#FFFFFF" />
      <ellipse cx="204" cy="187" rx="56" ry="94" fill="#006D77" />
      <ellipse cx="204" cy="187" rx="41" ry="68" fill="#FFFFFF" />
      <ellipse cx="204" cy="187" rx="27" ry="45" fill="#D4AF37" />
      <path d="M202 185l150-23" stroke="#00208A" strokeWidth="12" strokeLinecap="round" />
      <path d="M203 185l31-5" stroke="#DDE4F2" strokeWidth="17" strokeLinecap="round" />
      <path d="M349 162l-31-13 9 23z" fill="#D4AF37" />
      <path d="M355 161l-9-17 21 13-11 13z" fill="#E9967A" />
      <path d="M355 161l-4 18 23-22-17-7z" fill="#D4AF37" />
      <circle cx="204" cy="187" r="5" fill="#FFFFFF" />
    </svg>
  )
}

function createAnnulus(outerRadius: number, innerRadius: number, depth: number) {
  const shape = new THREE.Shape()
  shape.absellipse(0, 0, outerRadius, outerRadius, 0, Math.PI * 2, false, 0)
  const hole = new THREE.Path()
  hole.absellipse(0, 0, innerRadius, innerRadius, 0, Math.PI * 2, true, 0)
  shape.holes.push(hole)
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 64,
  })
}

function makeCylinderAlongZ(radius: number, length: number, color: number, metalness = 0.1) {
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 20)
  geometry.rotateX(Math.PI / 2)
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness }),
  )
}

export default function DartTarget3D({ className = '', height }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const launchRef = useRef<() => void>(() => undefined)
  const reducedMotion = useReducedMotion()
  const [webglUnavailable, setWebglUnavailable] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host || reducedMotion || !host.clientWidth || !host.clientHeight) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setWebglUnavailable(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, host.clientWidth / host.clientHeight, 0.1, 100)
    camera.up.set(0, 1, 0)
    scene.add(new THREE.AmbientLight(0xffffff, 1.9))

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8)
    keyLight.position.set(-3, 5, 6)
    scene.add(keyLight)

    const fillLight = new THREE.PointLight(0x006d77, 9)
    fillLight.position.set(3, 2, 4)
    scene.add(fillLight)

    const sceneGroup = new THREE.Group()
    scene.add(sceneGroup)

    const targetGroup = new THREE.Group()
    targetGroup.position.y = TARGET_RADIUS
    targetGroup.rotation.set(
      radians(TARGET_ROT_X_DEG),
      radians(TARGET_ROT_Y_DEG),
      radians(TARGET_ROT_Z_DEG),
    )
    sceneGroup.add(targetGroup)

    const bodyGeometry = new THREE.CylinderGeometry(
      TARGET_RADIUS,
      TARGET_RADIUS,
      TARGET_DEPTH,
      64,
    )
    bodyGeometry.rotateX(Math.PI / 2)
    const body = new THREE.Mesh(
      bodyGeometry,
      new THREE.MeshStandardMaterial({
        color: 0x001257,
        roughness: 0.35,
        metalness: 0.16,
      }),
    )
    targetGroup.add(body)

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(TARGET_RADIUS - 0.015, 0.025, 10, 64),
      new THREE.MeshStandardMaterial({ color: 0x00208a, roughness: 0.28, metalness: 0.22 }),
    )
    rim.position.z = TARGET_DEPTH / 2
    targetGroup.add(rim)

    const ringDepth = 0.015
    const ringBase = TARGET_DEPTH / 2
    const addRing = (outerRadius: number, innerRadius: number, step: number, color: number) => {
      const ring = new THREE.Mesh(
        createAnnulus(outerRadius, innerRadius, ringDepth),
        new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.08 }),
      )
      ring.position.z = ringBase + step * ringDepth
      targetGroup.add(ring)
    }

    addRing(1.24, 1.0, 0, 0xffffff)
    addRing(1.0, 0.75, 1, 0x006d77)
    addRing(0.75, 0.5, 2, 0xffffff)

    const bullseye = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, ringDepth, 64),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.32, metalness: 0.12 }),
    )
    bullseye.geometry.rotateX(Math.PI / 2)
    bullseye.position.z = ringBase + ringDepth * 3
    targetGroup.add(bullseye)

    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = 128
    shadowCanvas.height = 128
    const shadowContext = shadowCanvas.getContext('2d')
    if (shadowContext) {
      const gradient = shadowContext.createRadialGradient(64, 64, 4, 64, 64, 62)
      gradient.addColorStop(0, 'rgba(0, 18, 87, 0.22)')
      gradient.addColorStop(1, 'rgba(0, 18, 87, 0)')
      shadowContext.fillStyle = gradient
      shadowContext.fillRect(0, 0, 128, 128)
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas)
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.9, 1.65),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
      }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(0.32, 0.008, -0.3)
    sceneGroup.add(shadow)

    const dart = new THREE.Group()
    const dartModel = new THREE.Group()
    dartModel.position.z = DART_LENGTH / 2
    dart.add(dartModel)

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xdde4f2, roughness: 0.2, metalness: 0.9 }),
    )
    tip.rotation.x = -Math.PI / 2
    tip.position.z = -DART_LENGTH / 2 + 0.1
    dartModel.add(tip)

    dartModel.add(makeCylinderAlongZ(0.055, 0.24, 0xdde4f2, 0.88))
    const collar = makeCylinderAlongZ(0.085, 0.12, 0x006d77, 0.45)
    collar.position.z = -0.26
    dartModel.add(collar)

    const barrel = makeCylinderAlongZ(0.07, 0.34, 0x00208a, 0.28)
    barrel.position.z = -0.03
    dartModel.add(barrel)

    const shaft = makeCylinderAlongZ(0.025, 0.58, 0x002db3, 0.25)
    shaft.position.z = 0.43
    dartModel.add(shaft)

    const finShape = new THREE.Shape()
    finShape.moveTo(0, 0.3)
    finShape.lineTo(0.22, 0.42)
    finShape.lineTo(0.17, 0.75)
    finShape.lineTo(0, 0.8)
    finShape.closePath()
    const finGeometry = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    })
    finGeometry.rotateX(Math.PI / 2)

    for (let index = 0; index < 4; index += 1) {
      const color = index % 2 === 0 ? 0xd4af37 : 0xe9967a
      const fin = new THREE.Mesh(
        finGeometry.clone(),
        new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.12, side: THREE.DoubleSide }),
      )
      fin.rotation.z = (Math.PI / 2) * index
      dartModel.add(fin)
    }
    finGeometry.dispose()

    const impactZ = TARGET_DEPTH / 2 + 0.02 - DART_LENGTH * 0.03
    dart.position.set(0, 0, impactZ)
    dart.rotation.x = -radians(DART_EXTRA_TILT_DEG)
    targetGroup.add(dart)
    scene.updateMatrixWorld(true)

    const targetBounds = new THREE.Box3().setFromObject(targetGroup)
    const contactOffset = Math.max(0, -targetBounds.min.y)
    sceneGroup.position.y = contactOffset
    const fitBounds = new THREE.Box3().setFromObject(targetGroup)
    const fitCenter = fitBounds.getCenter(new THREE.Vector3())
    const fitSize = fitBounds.getSize(new THREE.Vector3())
    const elevation = radians(10)
    const cameraDirection = new THREE.Vector3(0, Math.sin(elevation), Math.cos(elevation))
    const cameraUp = new THREE.Vector3(0, Math.cos(elevation), -Math.sin(elevation))
    const verticalHalfFov = radians(camera.fov / 2)
    const marginScale = 0.76
    let fitDistance = 0
    const baseCameraPosition = new THREE.Vector3()
    const desiredCameraPosition = new THREE.Vector3()

    const fitCamera = () => {
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * camera.aspect)
      const halfSize = fitSize.clone().multiplyScalar(0.5)
      fitDistance = 0
      for (const xSign of [-1, 1]) {
        for (const ySign of [-1, 1]) {
          for (const zSign of [-1, 1]) {
            const corner = new THREE.Vector3(
              halfSize.x * xSign,
              halfSize.y * ySign,
              halfSize.z * zSign,
            )
            const depth = corner.dot(cameraDirection)
            const horizontal = Math.abs(corner.x)
            const vertical = Math.abs(corner.dot(cameraUp))
            fitDistance = Math.max(
              fitDistance,
              depth + horizontal / (Math.tan(horizontalHalfFov) * marginScale),
              depth + vertical / (Math.tan(verticalHalfFov) * marginScale),
            )
          }
        }
      }
      fitDistance += 0.25
      baseCameraPosition.copy(fitCenter).addScaledVector(cameraDirection, fitDistance)
      camera.position.copy(baseCameraPosition)
      camera.lookAt(fitCenter)
    }

    fitCamera()

    targetGroup.remove(dart)
    scene.add(dart)
    dart.visible = false

    const pulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.018, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0 }),
    )
    pulseRing.position.z = ringBase + ringDepth * 3 + 0.025
    pulseRing.visible = false
    targetGroup.add(pulseRing)

    const particles = new THREE.Group()
    particles.position.z = ringBase + ringDepth * 3 + 0.04
    particles.visible = false
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2
      const color = index % 2 === 0 ? 0xd4af37 : 0xe9967a
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 8, 8),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }),
      )
      particle.position.set(Math.cos(angle) * 0.1, Math.sin(angle) * 0.1, 0)
      particles.add(particle)
    }
    targetGroup.add(particles)

    const faceNormal = new THREE.Vector3()
    const impactPoint = new THREE.Vector3()
    const zAxis = new THREE.Vector3(0, 0, 1)
    const baseDartQuaternion = new THREE.Quaternion()
    const spinQuaternion = new THREE.Quaternion()
    const pointer = { x: 0, y: 0 }
    const clock = new THREE.Clock()
    const cameraRight = new THREE.Vector3(1, 0, 0)
    let activeTimeline: gsap.core.Timeline | null = null
    let launchPlayed = false

    const impactEffects = (onComplete: () => void) => {
      const position = targetGroup.position.clone()
      const worldNormal = new THREE.Vector3(0, 0, 1)
        .applyQuaternion(targetGroup.getWorldQuaternion(new THREE.Quaternion()))
        .normalize()

      pulseRing.visible = true
      pulseRing.scale.setScalar(0.18)
      const pulseMaterial = pulseRing.material as THREE.MeshBasicMaterial
      pulseMaterial.opacity = 0.85
      particles.visible = true
      particles.scale.setScalar(0.2)
      particles.children.forEach((particle) => {
        const material = (particle as THREE.Mesh).material as THREE.MeshBasicMaterial
        material.opacity = 0.95
      })

      activeTimeline = gsap.timeline({ onComplete })
        .to(dart.rotation, {
          x: -radians(DART_EXTRA_TILT_DEG) + 0.045,
          duration: 0.055,
          yoyo: true,
          repeat: 5,
          ease: 'sine.inOut',
        })
        .to(targetGroup.position, {
          x: position.x + worldNormal.x * 0.055,
          y: position.y + worldNormal.y * 0.055,
          z: position.z + worldNormal.z * 0.055,
          duration: 0.065,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
        }, 0)
        .to(pulseRing.scale, {
          x: 1.7,
          y: 1.7,
          z: 1.7,
          duration: 0.48,
          ease: 'power2.out',
          onUpdate: () => { pulseMaterial.opacity = Math.max(0, 0.85 * (1 - pulseRing.scale.x / 1.7)) },
        }, 0)
        .to(particles.scale, {
          x: 2,
          y: 2,
          z: 2,
          duration: 0.42,
          ease: 'power2.out',
          onUpdate: () => {
            const opacity = Math.max(0, 0.95 * (1 - particles.scale.x / 2))
            particles.children.forEach((particle) => {
              ((particle as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = opacity
            })
          },
        }, 0)
        .call(() => {
          pulseRing.visible = false
          particles.visible = false
        }, [], 0.5)
        .to({}, { duration: 3.5 }, 0.5)
    }

    const launchDart = () => {
      activeTimeline?.kill()
      activeTimeline = null
      pulseRing.visible = false
      particles.visible = false
      targetGroup.position.set(0, TARGET_RADIUS, 0)
      targetGroup.rotation.set(
        radians(TARGET_ROT_X_DEG),
        radians(TARGET_ROT_Y_DEG),
        radians(TARGET_ROT_Z_DEG),
      )
      sceneGroup.position.y = contactOffset
      targetGroup.updateMatrixWorld(true)

      if (dart.parent !== scene) scene.attach(dart)
      scene.updateMatrixWorld(true)
      bullseye.getWorldPosition(impactPoint)
      targetGroup.getWorldQuaternion(baseDartQuaternion)
      faceNormal.set(0, 0, 1).applyQuaternion(baseDartQuaternion).normalize()

      const right = new THREE.Vector3(1, 0, 0)
      const up = new THREE.Vector3(0, 1, 0)
      const start = impactPoint.clone()
        .addScaledVector(faceNormal, 6)
        .addScaledVector(up, 1.5)
        .addScaledVector(right, 1.8)
      const approach = impactPoint.clone()
        .addScaledVector(faceNormal, 4.3)
        .addScaledVector(up, 1.0)
        .addScaledVector(right, 1.0)
      const nearImpact = impactPoint.clone()
        .addScaledVector(faceNormal, 1.6)
        .addScaledVector(up, 0.35)
        .addScaledVector(right, 0.35)
      const flight = new THREE.CatmullRomCurve3([start, approach, nearImpact, impactPoint.clone()])
      const progress = { value: 0 }
      dart.position.copy(start)
      dart.visible = true
      launchPlayed = true

      activeTimeline = gsap.timeline({
        onComplete: () => {
          targetGroup.attach(dart)
          dart.position.set(0, 0, impactZ)
          dart.rotation.set(-radians(DART_EXTRA_TILT_DEG), 0, 0)
          impactEffects(() => {
            scene.attach(dart)
            const returnProgress = { value: 0 }
            activeTimeline = gsap.timeline({
              onComplete: launchDart,
            }).to(returnProgress, {
              value: 1,
              duration: 0.65,
              ease: 'power2.in',
              onUpdate: () => {
                const progressValue = Math.min(returnProgress.value, 0.9999)
                const t = 1 - progressValue
                dart.position.copy(flight.getPoint(t))
                const tangent = flight.getTangent(t).normalize()
                baseDartQuaternion.setFromUnitVectors(zAxis, tangent)
                spinQuaternion.setFromAxisAngle(tangent, returnProgress.value * Math.PI * 2)
                dart.quaternion.copy(spinQuaternion).multiply(baseDartQuaternion)
              },
            })
          })
        },
      }).to(progress, {
        value: 1,
        duration: 1.45,
        ease: 'power2.in',
        onUpdate: () => {
          const t = Math.min(progress.value, 0.9999)
          dart.position.copy(flight.getPoint(progress.value))
          const tangent = flight.getTangent(t).normalize()
          const tailDirection = tangent.negate()
          baseDartQuaternion.setFromUnitVectors(zAxis, tailDirection)
          spinQuaternion.setFromAxisAngle(tailDirection, progress.value * Math.PI * 2.5)
          dart.quaternion.copy(spinQuaternion).multiply(baseDartQuaternion)
        },
      })
    }

    launchRef.current = launchDart

    const fitCameraToHost = () => {
      if (!host.clientWidth || !host.clientHeight) return
      fitCamera()
      renderer.setSize(host.clientWidth, host.clientHeight)
    }

    const resizeObserver = new ResizeObserver(fitCameraToHost)
    resizeObserver.observe(host)

    const onPointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect()
      pointer.x = THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2, -1, 1)
      pointer.y = THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * 2, -1, 1)
    }
    host.addEventListener('pointermove', onPointerMove)

    let visible = false
    let animationFrame: number | null = null
    const pointerAngle = radians(3)
    const renderFrame = () => {
      if (!visible) {
        animationFrame = null
        return
      }

      const elapsed = clock.getElapsedTime()
      sceneGroup.position.y = contactOffset + Math.max(0, Math.sin(elapsed * 0.8) * 0.02)
      desiredCameraPosition.copy(baseCameraPosition)
        .addScaledVector(cameraRight, pointer.x * fitDistance * Math.tan(pointerAngle))
        .addScaledVector(cameraUp, pointer.y * fitDistance * Math.tan(pointerAngle))
      camera.position.lerp(desiredCameraPosition, 0.08)
      camera.lookAt(fitCenter)
      renderer.render(scene, camera)
      animationFrame = requestAnimationFrame(renderFrame)
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && animationFrame === null) renderFrame()
      if (!visible && animationFrame !== null) {
        cancelAnimationFrame(animationFrame)
        animationFrame = null
      }
    })
    visibilityObserver.observe(host)

    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: host.closest('.dashboard-section') ?? host,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          if (!launchPlayed) launchDart()
        },
      })
    }, host)

    const interactive = !reducedMotion && !webglUnavailable
    if (interactive) {
      const section = host
      section.setAttribute('role', 'button')
      section.setAttribute('tabindex', '0')
      section.setAttribute('aria-label', 'Clique, Enter ou Espaço para lançar o dardo novamente')
    }

    return () => {
      activeTimeline?.kill()
      launchRef.current = () => undefined
      context.revert()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      if (animationFrame !== null) cancelAnimationFrame(animationFrame)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      shadowTexture.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      host.removeAttribute('role')
      host.removeAttribute('tabindex')
      host.removeAttribute('aria-label')
    }
  }, [reducedMotion])

  const style: CSSProperties = height === undefined
    ? {}
    : { height: typeof height === 'number' ? `${height}px` : height }
  const interactive = !reducedMotion && !webglUnavailable

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    launchRef.current()
  }

  return (
    <div
      ref={hostRef}
      className={`${styles.scene} ${className}`}
      style={style}
      role={interactive ? 'button' : 'img'}
      aria-label={interactive ? 'Clique, Enter ou Espaço para lançar o dardo novamente' : 'Alvo de dardos com um dardo cravado no centro'}
      tabIndex={interactive ? 0 : -1}
      onClick={interactive ? () => launchRef.current() : undefined}
      onKeyDown={onKeyDown}
    >
      {(reducedMotion || webglUnavailable) && <StaticTarget />}
    </div>
  )
}
