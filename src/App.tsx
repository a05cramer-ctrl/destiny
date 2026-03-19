import { useEffect, useRef, useState, useCallback } from 'react'
import heroImage from './assets/destiny-hero.jpeg'
import './App.css'

const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000' // Replace with your CA
const TWITTER_URL = 'https://x.com/folllowdestiny'

interface Star {
  x: number
  y: number
  size: number
  speed: number
  twinkleSpeed: number
  twinkleOffset: number
  layer: number
}

interface ShootingStar {
  id: number
  x: number
  y: number
  delay: number
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const starsRef = useRef<Star[]>([])
  const [loaded, setLoaded] = useState(false)
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([])
  const [copied, setCopied] = useState(false)
  const shootingIdRef = useRef(0)

  const copyCa = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTRACT_ADDRESS)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [])

  const spawnShootingStar = useCallback(() => {
    const id = ++shootingIdRef.current
    setShootingStars(prev => [...prev, {
      id,
      x: Math.random() * window.innerWidth * 0.7,
      y: Math.random() * window.innerHeight * 0.4,
      delay: 0,
    }])
    setTimeout(() => {
      setShootingStars(prev => prev.filter(s => s.id !== id))
    }, 1200)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    if (starsRef.current.length === 0) {
      for (let i = 0; i < 600; i++) {
        const layer = Math.floor(Math.random() * 3) + 1
        starsRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: layer === 1 ? Math.random() * 0.8 + 0.3
              : layer === 2 ? Math.random() * 1.2 + 0.5
              : Math.random() * 2 + 1,
          speed: layer === 1 ? 0.1 : layer === 2 ? 0.25 : 0.5,
          twinkleSpeed: Math.random() * 0.03 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          layer,
        })
      }
    }

    let frame: number
    let time = 0

    const animate = () => {
      time += 1
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      const mx = (mouseRef.current.x - w / 2) / w
      const my = (mouseRef.current.y - h / 2) / h

      for (const star of starsRef.current) {
        const parallaxX = mx * star.layer * 15
        const parallaxY = my * star.layer * 15

        star.y -= star.speed
        if (star.y < -10) {
          star.y = h + 10
          star.x = Math.random() * w
        }

        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset) * 0.5 + 0.5
        const x = star.x + parallaxX
        const y = star.y + parallaxY

        if (star.size > 1.5) {
          ctx.save()
          ctx.globalAlpha = twinkle * 0.3
          const grad = ctx.createRadialGradient(x, y, 0, x, y, star.size * 4)
          grad.addColorStop(0, 'rgba(180, 210, 255, 0.6)')
          grad.addColorStop(1, 'transparent')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(x, y, star.size * 4, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        ctx.save()
        ctx.globalAlpha = twinkle * 0.7 + 0.3
        const coreColor = star.layer === 3
          ? `rgba(255, 240, 200, ${twinkle})`
          : `rgba(220, 230, 255, ${twinkle})`
        ctx.fillStyle = coreColor
        ctx.beginPath()
        ctx.arc(x, y, star.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      frame = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  useEffect(() => {
    setTimeout(() => setLoaded(true), 200)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.4) spawnShootingStar()
    }, 3000)
    return () => clearInterval(interval)
  }, [spawnShootingStar])

  const tickerText = ' $DESTINY \u00B7 FOLLOW YOUR DESTINY \u00B7 $DESTINY \u00B7 THE COSMOS AWAITS \u00B7 $DESTINY \u00B7 NAVIGATE THE STARS \u00B7 $DESTINY \u00B7 INFINITE POTENTIAL \u00B7 '
  const runes = ['\u2726', '\u27E1', '\u25C8', '\u2727', '\u22B9', '\u22C6', '\u221E', '\u2606', '\u2736', '\u229B', '\u2316', '\u2605']

  const particles = useRef(
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 15}s`,
      duration: `${8 + Math.random() * 14}s`,
      size: `${2 + Math.random() * 4}px`,
    }))
  )

  return (
    <div className="cosmos">
      <canvas ref={canvasRef} className="starfield" />

      <div className="nebula-layer">
        <div className="nebula nebula-1" />
        <div className="nebula nebula-2" />
        <div className="nebula nebula-3" />
        <div className="nebula nebula-4" />
      </div>

      <div className="galaxy galaxy-1" />
      <div className="galaxy galaxy-2" />

      <div className="runes-layer">
        {runes.map((rune, i) => (
          <span
            key={i}
            className="floating-rune"
            style={{
              left: `${8 + (i * 7.5) % 84}%`,
              top: `${3 + (i * 11) % 88}%`,
              animationDelay: `${i * 0.6}s`,
              animationDuration: `${5 + i * 0.4}s`,
              fontSize: `${14 + (i % 5) * 7}px`,
            }}
          >
            {rune}
          </span>
        ))}
      </div>

      <div className="particles">
        {particles.current.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              width: p.size,
              height: p.size,
            }}
          />
        ))}
      </div>

      {shootingStars.map(s => (
        <div
          key={s.id}
          className="shooting-star"
          style={{ left: s.x, top: s.y }}
        />
      ))}

      <div className="ticker-bar">
        <div className="ticker-track">
          <span className="ticker-text">{tickerText.repeat(8)}</span>
        </div>
      </div>

      <main className={`main-content ${loaded ? 'loaded' : ''}`}>
        <section className="hero-section">
          <div className="hero-glow" />
          <div className="hero-ring" />
          <div className="hero-ring hero-ring-2" />
          <img src={heroImage} alt="Destiny" className="hero-image" />

          <h1 className="main-title">
            {'Follow Your Destiny'.split('').map((char, i) => (
              <span
                key={i}
                className="title-letter"
                style={{ animationDelay: `${0.5 + i * 0.05}s` }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </h1>

          <p className="subtitle">The Cosmos Awaits</p>

          <div className="infinity-symbol">{'\u221E'}</div>

          <div className="action-buttons">
            <a
              href={TWITTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="action-btn action-btn-twitter"
              aria-label="Follow on X (Twitter)"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>X</span>
            </a>
            <button
              type="button"
              onClick={copyCa}
              className="action-btn action-btn-copy"
              aria-label="Copy contract address"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
              </svg>
              <span>{copied ? 'Copied!' : 'Copy CA'}</span>
            </button>
          </div>
        </section>

        <div className="ticker-bar ticker-bar-reverse">
          <div className="ticker-track ticker-track-reverse">
            <span className="ticker-text">{tickerText.repeat(8)}</span>
          </div>
        </div>

        <section className="features-section">
          <div className="feature-card">
            <div className="card-icon">{'\u2726'}</div>
            <h2>Navigate the Stars</h2>
            <p>
              Chart your course through infinite galaxies.
              Every star holds a secret, every constellation a path to the unknown.
            </p>
          </div>
          <div className="feature-card">
            <div className="card-icon">{'\u221E'}</div>
            <h2>Infinite Possibilities</h2>
            <p>
              Destiny has no limits. The universe expands endlessly,
              and so does your cosmic potential.
            </p>
          </div>
          <div className="feature-card">
            <div className="card-icon">{'\u25C8'}</div>
            <h2>Cosmic Energy</h2>
            <p>
              Harness the power of celestial forces.
              Let the cosmic energy guide your journey through space and time.
            </p>
          </div>
        </section>

        <div className="compass">
          <div className="compass-ring">
            <span className="compass-n">N</span>
            <span className="compass-e">E</span>
            <span className="compass-s">S</span>
            <span className="compass-w">W</span>
          </div>
          <div className="compass-needle" />
        </div>
      </main>

      <div className="ticker-bar ticker-bottom">
        <div className="ticker-track">
          <span className="ticker-text">{tickerText.repeat(8)}</span>
        </div>
      </div>
    </div>
  )
}

export default App
