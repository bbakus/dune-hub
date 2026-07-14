import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const services = [
  {
    name: 'Jellyfin',
    detail: 'Your movies, shows & music',
    href: 'http://localhost:8096',
    className: 'jellyfin',
    mark: '◆',
  },
  {
    name: 'Netflix',
    detail: 'Streaming',
    href: 'https://www.netflix.com/browse',
    className: 'netflix',
    mark: 'N',
  },
  {
    name: 'Prime Video',
    detail: 'Streaming',
    href: 'https://www.amazon.com/gp/video/storefront',
    className: 'prime',
    mark: 'prime',
  },
  {
    name: 'YouTube',
    detail: 'Watch',
    href: 'https://www.youtube.com/tv',
    className: 'youtube',
    mark: '▶',
  },
  {
    name: 'Disney+',
    detail: 'Streaming',
    href: 'https://www.disneyplus.com/',
    className: 'disney',
    mark: 'Disney+',
  },
]

function App() {
  const [now, setNow] = useState(() => new Date())
  const [controller, setController] = useState(false)
  const held = useRef({})

  const greeting = useMemo(() => {
    const hour = now.getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }, [now])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const focusables = () => [...document.querySelectorAll('[data-tv-focus]')]
    const move = (direction) => {
      const items = focusables()
      const current = document.activeElement
      const from = current?.getBoundingClientRect?.()
      if (!from || !items.includes(current)) {
        items[0]?.focus()
        return
      }

      const candidates = items
        .filter((item) => item !== current)
        .map((item) => {
          const rect = item.getBoundingClientRect()
          const dx = rect.left + rect.width / 2 - (from.left + from.width / 2)
          const dy = rect.top + rect.height / 2 - (from.top + from.height / 2)
          const valid = direction === 'left' ? dx < -20 : direction === 'right' ? dx > 20 : direction === 'up' ? dy < -20 : dy > 20
          const primary = direction === 'left' || direction === 'right' ? Math.abs(dx) : Math.abs(dy)
          const secondary = direction === 'left' || direction === 'right' ? Math.abs(dy) : Math.abs(dx)
          return { item, valid, score: primary + secondary * 2.4 }
        })
        .filter(({ valid }) => valid)
        .sort((a, b) => a.score - b.score)
      candidates[0]?.item.focus()
    }

    const keydown = (event) => {
      const directions = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }
      if (directions[event.key]) {
        event.preventDefault()
        move(directions[event.key])
      }
    }

    const onConnected = () => setController(true)
    const onDisconnected = () => setController([...navigator.getGamepads()].some(Boolean))
    window.addEventListener('keydown', keydown)
    window.addEventListener('gamepadconnected', onConnected)
    window.addEventListener('gamepaddisconnected', onDisconnected)

    let frame
    const poll = () => {
      const pad = navigator.getGamepads?.().find(Boolean)
      if (pad) setController(true)
      const pressed = pad ? {
        left: pad.buttons[14]?.pressed || pad.axes[0] < -0.65,
        right: pad.buttons[15]?.pressed || pad.axes[0] > 0.65,
        up: pad.buttons[12]?.pressed || pad.axes[1] < -0.65,
        down: pad.buttons[13]?.pressed || pad.axes[1] > 0.65,
        accept: pad.buttons[0]?.pressed,
        home: pad.buttons[16]?.pressed,
      } : {}

      for (const [action, active] of Object.entries(pressed)) {
        if (active && !held.current[action]) {
          if (['left', 'right', 'up', 'down'].includes(action)) move(action)
          if (action === 'accept') document.activeElement?.click?.()
          if (action === 'home') window.location.href = '/'
        }
      }
      held.current = pressed
      frame = requestAnimationFrame(poll)
    }
    frame = requestAnimationFrame(poll)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('gamepadconnected', onConnected)
      window.removeEventListener('gamepaddisconnected', onDisconnected)
    }
  }, [])

  return (
    <main className="hub-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-glyph">D</span><span>DUNE</span></div>
        <div className="topbar-right">
          <span className={`controller-status ${controller ? 'online' : ''}`}>
            <span className="controller-dot" />{controller ? 'Controller connected' : 'Controller ready'}
          </span>
          <div className="clock">
            <strong>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</strong>
            <span>{now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">HOME</p>
        <h1>{greeting}.</h1>
        <p>What are we watching?</p>
      </section>

      <section aria-labelledby="watch-heading">
        <div className="section-heading">
          <h2 id="watch-heading">Watch</h2>
          <span>Press <kbd>A</kbd> to open</span>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <a
              className={`service-card ${service.className} ${index === 0 ? 'featured' : ''}`}
              href={service.href}
              data-tv-focus
              key={service.name}
            >
              <div className="service-glow" />
              <span className="service-mark">{service.mark}</span>
              <span className="service-copy"><strong>{service.name}</strong><small>{service.detail}</small></span>
              <span className="open-arrow">↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="dashboard" aria-labelledby="today-heading">
        <div className="section-heading">
          <h2 id="today-heading">At a glance</h2>
        </div>
        <div className="dash-grid">
          <button className="dash-card weather" data-tv-focus>
            <span className="dash-icon">☾</span>
            <span><small>OUTSIDE</small><strong>72°</strong><em>Clear tonight</em></span>
          </button>
          <button className="dash-card delivery" data-tv-focus>
            <span className="dash-icon">⌑</span>
            <span><small>TOMORROW</small><strong>Amazon delivery</strong><em>Arriving by 8 PM</em></span>
          </button>
          <button className="dash-card system" data-tv-focus>
            <span className="dash-icon pulse">●</span>
            <span><small>MEDIA SERVER</small><strong>Jellyfin is online</strong><em>localhost:8096</em></span>
          </button>
        </div>
      </section>

      <footer>
        <span><kbd>✣</kbd> Navigate</span><span><kbd>A</kbd> Select</span><span><kbd>◉</kbd> Home</span>
        <span className="footer-note">Dune Hub · localhost:6969</span>
      </footer>
    </main>
  )
}

export default App
