import { useRef, type ReactNode, type MouseEvent } from 'react'
import { gsap } from '../../lib/gsap'

export function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  function onMove(event: MouseEvent<HTMLDivElement>) {
    if (!ref.current || window.matchMedia('(pointer: coarse)').matches) return
    const bounds = ref.current.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    gsap.to(ref.current, {
      rotateX: -y * 8,
      rotateY: x * 8,
      duration: 0.35,
      ease: 'power2.out',
      transformPerspective: 1000,
    })
    ref.current.style.setProperty('--pointer-x', `${(x + 0.5) * 100}%`)
    ref.current.style.setProperty('--pointer-y', `${(y + 0.5) * 100}%`)
  }

  function onLeave() {
    if (ref.current) {
      gsap.to(ref.current, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.7,
        ease: 'elastic.out(1, 0.55)',
      })
    }
  }

  return (
    <div ref={ref} className={`tilt-card ${className}`} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="tilt-card__glare" aria-hidden="true" />
      {children}
    </div>
  )
}
