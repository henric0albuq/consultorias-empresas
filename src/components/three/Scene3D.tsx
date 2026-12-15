import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type Variant = 'hero' | 'dashboard'

export default function Scene3D({ variant }: { variant: Variant }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host || reducedMotion) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, host.clientWidth / host.clientHeight, 0.1, 100)
    camera.position.set(0, 3.2, variant === 'hero' ? 8.5 : 10)
    const group = new THREE.Group()
    scene.add(group)
    scene.add(new THREE.AmbientLight(0xffffff, 2.2))
    const keyLight = new THREE.DirectionalLight(0xffffff, 3)
    keyLight.position.set(4, 8, 6)
    scene.add(keyLight)
    const point = new THREE.PointLight(variant === 'hero' ? 0x006d77 : 0xd4af37, 18)
    point.position.set(-4, 3, 3)
    scene.add(point)

    const colors = variant === 'hero'
      ? [0xdde8ff, 0xc6d8ff, 0xd4af37, 0xf4f7ff]
      : [0x002db3, 0x006d77, 0xd4af37, 0xe9967a]
    const material = (color: number) => new THREE.MeshStandardMaterial({
      color,
      roughness: 0.34,
      metalness: 0.18,
      emissive: variant === 'hero' ? color : 0x000000,
      emissiveIntensity: 0.08,
    })

    if (variant === 'hero') {
      for (let i = 0; i < 5; i++) {
        const height = 0.55 + i * 0.27
        const block = new THREE.Mesh(new THREE.BoxGeometry(1.05, height, 0.72), material(colors[i % colors.length]))
        block.position.set((i - 2) * 0.92, height / 2 - 0.65, 0)
        group.add(block)
      }
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.25, roughness: 0.2, emissive: 0xd4af37, emissiveIntensity: 0.32 }),
      )
      group.add(sphere)
      const nodes: THREE.Vector3[] = []
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2
        const node = new THREE.Vector3(Math.cos(angle) * (2.1 + (i % 3) * 0.24), Math.sin(angle) * 1.3, (i % 4) * 0.35 - 0.5)
        nodes.push(node)
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), material(i % 2 ? 0xffffff : 0x006d77))
        dot.position.copy(node)
        group.add(dot)
      }
      for (let i = 0; i < nodes.length; i++) {
        const geometry = new THREE.BufferGeometry().setFromPoints([nodes[i], nodes[(i + 1) % nodes.length]])
        group.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x73cdd0, transparent: true, opacity: 0.36 })))
      }
      group.userData.sphere = sphere
    } else {
      const platform = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.18, 3.5), material(0xf5f5f7))
      platform.position.y = -0.15
      group.add(platform)
      for (let i = 0; i < 4; i++) {
        const column = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.8 + (i % 3) * 0.35, 0.48), material(colors[i]))
        column.position.set((i % 2) * 1.5 - 0.75, 0.35 + (i % 3) * 0.175, (i < 2 ? -0.7 : 0.7))
        group.add(column)
      }
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.17, 12, 72), new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.26, metalness: 0.28 }))
      torus.position.set(1.55, 0.45, 0.1)
      torus.rotation.x = 0.7
      group.add(torus)
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2, 0.4, 1.2),
        new THREE.Vector3(-1, 1.25, 0.8),
        new THREE.Vector3(0, 0.8, 0.3),
        new THREE.Vector3(1.5, 1.6, -0.6),
      ])
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.035, 8, false), material(0xd4af37)))
    }

    const grid = new THREE.GridHelper(8, 16, variant === 'hero' ? 0x77a2ff : 0x9ca3af, variant === 'hero' ? 0x3157ad : 0xd1d5db)
    grid.position.y = -0.7
    const gridMaterial = grid.material as THREE.Material
    gridMaterial.transparent = true
    gridMaterial.opacity = 0.28
    group.add(grid)

    let frame = 0
    let visible = true
    let pointerX = 0
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    observer.observe(host)
    const resizeObserver = new ResizeObserver(() => {
      if (!host.clientWidth || !host.clientHeight) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
    })
    resizeObserver.observe(host)
    const onPointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect()
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.22
    }
    host.addEventListener('pointermove', onPointerMove)
    const clock = new THREE.Clock()
    const animate = () => {
      frame = requestAnimationFrame(animate)
      if (!visible) return
      const elapsed = clock.getElapsedTime()
      group.rotation.y += (pointerX + Math.sin(elapsed * 0.25) * 0.025 - group.rotation.y) * 0.025
      if (variant === 'hero' && group.userData.sphere) {
        const sphere = group.userData.sphere as THREE.Mesh
        const step = (elapsed * 0.22) % 1
        sphere.position.set(-1.85 + step * 3.7, -0.25 + step * 1.5 + Math.sin(elapsed * 2) * 0.06, 0.55)
      }
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((entry) => entry.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [reducedMotion, variant])

  const isStatic = reducedMotion || failed
  return (
    <div className={`scene3d scene3d--${variant} ${isStatic ? 'scene3d--static' : ''}`} ref={hostRef} aria-hidden="true">
      <svg className="scene-fallback-art" viewBox="0 0 520 360" role="presentation">
        <defs><linearGradient id={`scene-gradient-${variant}`} x1="0" x2="1"><stop stopColor="#002DB3" /><stop offset="1" stopColor="#006D77" /></linearGradient></defs>
        <path d="M75 270h75v-50h70v-50h70v-50h70v-50h85v200H75z" fill={`url(#scene-gradient-${variant})`} opacity=".88" />
        <circle cx="360" cy="112" r="22" fill="#D4AF37" />
        <path d="M65 290h400" stroke={variant === 'hero' ? '#fff' : '#002DB3'} strokeOpacity=".3" strokeWidth="2" />
      </svg>
    </div>
  )
}
