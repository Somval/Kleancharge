import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export const Logo = () => (
  <Link to="/" className="logo" aria-label="KleanCharge home">
    <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
      <path d="M40 14A19 19 0 0 0 10 12" fill="none" stroke="#b8860b" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 20a19 19 0 0 0 6 20" fill="none" stroke="#d9a520" strokeWidth="4" strokeLinecap="round" />
      <path d="M20 42a19 19 0 0 0 20-8h-10" fill="none" stroke="#ecd48a" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 10c9 3 13 12 8 20-3 4-9 6-14 3-5-5-3-17 6-23z" fill="#4b5320" />
    </svg>
    <span>Klean<b>Charge</b></span>
  </Link>
)

export const Phone = ({ src, alt, className = '' }) => (
  <div className={`phone ${className}`}>
    <img src={src} alt={alt} loading="lazy" />
  </div>
)

export const Bolt = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z" /></svg>
)


const P = {
  bolt: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z', calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', car: 'M3 13l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v5h-3v-2H6v2H3v-5zM7 13h.01M17 13h.01',
  clock: 'M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', check: 'M20 6 9 17l-5-5', arrow: 'M5 12h14M13 5l7 7-7 7', plus: 'M12 5v14M5 12h14',
  headset: 'M3 14v-2a9 9 0 0 1 18 0v2M3 14h3v5H4a1 1 0 0 1-1-1v-4zM21 14h-3v5h2a1 1 0 0 0 1-1v-4z', layers: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  grid: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z', logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', refresh: 'M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M3 21v-5h5',
  building: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  wallet: 'M3 7a2 2 0 0 1 2-2h14v4M3 7v10a2 2 0 0 0 2 2h16V9H5a2 2 0 0 1-2-2zM17 14h.01',
  truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  megaphone: 'M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1zM19 8a5 5 0 0 1 0 8',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3', x: 'M18 6 6 18M6 6l12 12',
  sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', menu: 'M4 7h16M4 12h16M4 17h16',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z',
}
export const Icon = ({ n, size = 20, ...r }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...r}><path d={P[n]} /></svg>
)

export function Ring({ pct, size = 120, label, sub }) {
  const r = 50, c = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r={r} className="ring-bg" /><circle cx="60" cy="60" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(pct, 100) / 100)} transform="rotate(-90 60 60)" /></svg>
      <div><b>{label}</b>{sub && <small>{sub}</small>}</div>
    </div>
  )
}

export function Reveal({ as: T = 'div', delay = 0, className = '', children }) {
  const ref = useRef(null); const [on, setOn] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); o.disconnect() } }, { threshold: 0.12 })
    o.observe(ref.current); return () => o.disconnect()
  }, [])
  return <T ref={ref} style={{ '--d': delay + 'ms' }} className={`rv ${on ? 'in' : ''} ${className}`}>{children}</T>
}

export function TrackMap() {
  const route = 'M70 280 C 150 270, 160 190, 240 178 S 370 160, 440 70'
  return (
    <svg className="map" viewBox="0 0 520 340" role="img" aria-label="Driver route to your location">
      <defs><linearGradient id="rt" x1="0" x2="1"><stop offset="0" stopColor="#8fd14f" /><stop offset="1" stopColor="#e6c35c" /></linearGradient></defs>
      <g className="streets">{[60, 120, 180, 240, 300].map((y) => <path key={y} d={`M0 ${y} H520`} />)}{[80, 160, 240, 320, 400, 480].map((x) => <path key={x} d={`M${x} 0 V340`} />)}<path d="M0 330 C 120 290, 260 320, 520 250" className="water" /></g>
      <path d={route} className="route-bg" /><path d={route} className="route" stroke="url(#rt)" />
      <g transform="translate(70 280)"><circle r="12" className="hub" /><circle r="4" fill="#0e1c0a" /></g>
      <g transform="translate(440 70)"><circle r="22" className="pulse" /><path d="M0 -20c9 0 15 7 15 15 0 11-15 25-15 25S-15 6-15-5c0-8 6-15 15-15z" className="pin" /><circle cy="-5" r="5" fill="#0e1c0a" /></g>
      <g><circle r="16" className="van"><animateMotion dur="9s" repeatCount="indefinite" path={route} /></circle><path d="M-4 -8 5 -8 0 0h5l-9 9 2-7h-5z" fill="#0e1c0a" transform="scale(.8)"><animateMotion dur="9s" repeatCount="indefinite" path={route} /></path></g>
    </svg>
  )
}
