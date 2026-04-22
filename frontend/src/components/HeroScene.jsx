import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

/* ── Floating stadium dust particles ──────────────────────── */

function ParticleField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)

    const make = (c) => ({
      x:      Math.random() * c.width,
      y:      Math.random() * c.height,
      vx:     (Math.random() - 0.5) * 0.2,
      vy:     -(Math.random() * 0.3 + 0.05),
      size:   Math.random() * 1.6 + 0.3,
      alpha:  Math.random() * 0.4 + 0.08,
      golden: Math.random() > 0.55,
      life:   Math.random(),
    })

    const particles = Array.from({ length: 180 }, () => make(canvas))
    let raf

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy; p.life += 0.0006
        if (p.y < -10 || p.life > 1) { particles[i] = { ...make(canvas), y: canvas.height + 5 }; return }
        const fade = p.life < 0.1 ? p.life / 0.1 : p.life > 0.85 ? (1 - p.life) / 0.15 : 1
        ctx.globalAlpha = p.alpha * fade
        ctx.fillStyle   = p.golden ? '#ffd075' : '#7ab8ff'
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill()
      })
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
}

/* ── Stadium spotlight beams ──────────────────────────────── */

const BEAMS = [
  { left: '8%',  top: '-6%', angle: 32,  sweep: 22, dur: 13, delay: 0,   color: 'rgba(255,248,190,0.08)' },
  { left: '28%', top: '-9%', angle: 50,  sweep: 30, dur: 18, delay: 2.8, color: 'rgba(190,220,255,0.06)' },
  { left: '68%', top: '-9%', angle: -46, sweep: 28, dur: 14, delay: 1.2, color: 'rgba(255,248,190,0.08)' },
  { left: '88%', top: '-6%', angle: -28, sweep: 20, dur: 11, delay: 4.0, color: 'rgba(190,220,255,0.06)' },
]

function SpotlightBeams() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {BEAMS.map((b, i) => (
        <motion.div key={i}
          style={{
            position: 'absolute', left: b.left, top: b.top,
            width: '460px', height: '130vh',
            background: `linear-gradient(to bottom, ${b.color}, transparent 70%)`,
            clipPath: 'polygon(50% 0%, 4% 100%, 96% 100%)',
            transformOrigin: '50% 0%',
          }}
          animate={{ rotate: [b.angle - b.sweep / 2, b.angle + b.sweep / 2, b.angle - b.sweep / 2] }}
          transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

/* ── Baseball diamond (bird's-eye with CSS perspective) ───── */

function BaseballDiamond() {
  return (
    <div
      style={{
        position:        'absolute',
        bottom:          '-18%',
        left:            '-15%',
        right:           '-15%',
        transform:       'perspective(700px) rotateX(52deg)',
        transformOrigin: '50% 100%',
        pointerEvents:   'none',
      }}
    >
      <svg
        viewBox="0 0 800 560"
        style={{ width: '100%', opacity: 0.62, display: 'block',
                 filter: 'drop-shadow(0 -30px 80px rgba(15,60,20,0.8))' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Alternating mow stripes */}
          <pattern id="hf-grass" x="0" y="0" width="44" height="560" patternUnits="userSpaceOnUse">
            <rect x="0"  width="22" height="560" fill="#1a6228" />
            <rect x="22" width="22" height="560" fill="#155022" />
          </pattern>
          {/* Fade the edges to black */}
          <radialGradient id="hf-fade" cx="50%" cy="90%" r="75%">
            <stop offset="0%"   stopOpacity="0" stopColor="black" />
            <stop offset="75%"  stopOpacity="0" stopColor="black" />
            <stop offset="100%" stopOpacity="1" stopColor="black" />
          </radialGradient>
          <clipPath id="hf-field">
            {/* Wedge from home plate to outfield wall */}
            <path d="M 400,530 L 20,10 A 520,520 0 0,1 780,10 Z" />
          </clipPath>
        </defs>

        {/* Outfield grass */}
        <path d="M 400,530 L 20,10 A 520,520 0 0,1 780,10 Z" fill="url(#hf-grass)" />

        {/* Warning track ring */}
        <path d="M 400,530 L 20,10 A 520,520 0 0,1 780,10 Z"
              fill="none" stroke="#c87940" strokeWidth="22" opacity="0.45"
              clipPath="url(#hf-field)" />

        {/* Infield dirt diamond */}
        <polygon points="400,235 548,375 400,515 252,375" fill="#9b6a3e" />

        {/* Infield grass (inside the baselines) */}
        <polygon points="400,260 528,375 400,490 272,375" fill="url(#hf-grass)" opacity="0.65" />

        {/* Pitcher's mound */}
        <ellipse cx="400" cy="375" rx="22" ry="16" fill="#8a5c30" />
        <ellipse cx="400" cy="372" rx="10" ry="7"  fill="#7a5028" />

        {/* Home plate */}
        <polygon points="400,515 388,505 388,490 412,490 412,505" fill="white" opacity="0.95" />

        {/* Batter's boxes */}
        <rect x="350" y="490" width="34" height="24" rx="1" fill="none" stroke="white" strokeWidth="1.5" opacity="0.5" />
        <rect x="416" y="490" width="34" height="24" rx="1" fill="none" stroke="white" strokeWidth="1.5" opacity="0.5" />

        {/* Bases (rotated squares) */}
        {/* 2nd base */}
        <rect x="391" y="226" width="18" height="18" fill="white" opacity="0.95"
              transform="rotate(45, 400, 235)" />
        {/* 3rd base */}
        <rect x="243" y="366" width="18" height="18" fill="white" opacity="0.95"
              transform="rotate(45, 252, 375)" />
        {/* 1st base */}
        <rect x="539" y="366" width="18" height="18" fill="white" opacity="0.95"
              transform="rotate(45, 548, 375)" />

        {/* Foul lines */}
        <line x1="400" y1="515" x2="20"  y2="10" stroke="white" strokeWidth="2.5" opacity="0.65" />
        <line x1="400" y1="515" x2="780" y2="10" stroke="white" strokeWidth="2.5" opacity="0.65" />

        {/* Base paths */}
        <polygon points="400,235 548,375 400,515 252,375" fill="none"
                 stroke="white" strokeWidth="1.5" opacity="0.25" strokeDasharray="6 4" />

        {/* Edge fade overlay */}
        <rect x="0" y="0" width="800" height="560" fill="url(#hf-fade)" />
      </svg>
    </div>
  )
}

/* ── Scene ────────────────────────────────────────────────── */

export default function HeroScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {/* Stadium green glow from the field below */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 130% 55% at 50% 125%, rgba(8,48,14,0.8) 0%, transparent 60%)',
      }} />
      {/* Cool blue from stadium lights above */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 100% 45% at 50% -5%, rgba(15,45,110,0.2) 0%, transparent 65%)',
      }} />

      <SpotlightBeams />
      <ParticleField />
      <BaseballDiamond />
    </div>
  )
}
