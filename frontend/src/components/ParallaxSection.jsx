import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function ParallaxSection({ children, speed = 0.3, className = '' }) {
  const sectionRef = useRef(null)
  const bgRef      = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const bg      = bgRef.current
    if (!section || !bg) return

    const tl = gsap.to(bg, {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })

    return () => tl.scrollTrigger?.kill()
  }, [speed])

  return (
    <div ref={sectionRef} className={`parallax-section ${className}`}>
      <div ref={bgRef} className="parallax-bg">
        {children}
      </div>
    </div>
  )
}
