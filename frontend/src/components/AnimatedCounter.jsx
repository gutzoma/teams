import { useRef, useEffect, useState } from 'react'

export default function AnimatedCounter({ end, label, suffix = '' }) {
  const [count,   setCount]   = useState(0)
  const [started, setStarted] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true)
          let start = 0
          const duration = 2000
          const step = end / (duration / 16)
          const timer = setInterval(() => {
            start += step
            if (start >= end) { setCount(end); clearInterval(timer) }
            else setCount(Math.floor(start))
          }, 16)
        }
      },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [end, started])

  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-5xl md:text-6xl gradient-text mb-2">
        {count.toLocaleString()}{suffix}
      </div>
      <p className="text-white/50 text-sm uppercase tracking-wider font-medium">{label}</p>
    </div>
  )
}
