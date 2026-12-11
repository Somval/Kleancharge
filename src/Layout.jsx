import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Logo, Icon } from './ui.jsx'
import { useStore } from './store.jsx'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { user } = useStore()
  const { pathname } = useLocation()
  const [y, setY] = useState(0)
  useEffect(() => { const f = () => setY(window.scrollY); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname])
  const app = /^\/(app|admin)/.test(pathname), auth = ['/login', '/signup'].includes(pathname), solid = y > 40 || pathname !== '/'
  return (
    <>
      {!app && <header className={'nav' + (solid ? ' solid' : '')}>
        <div className="wrap nav-in">
          <Logo />
          <nav className={open ? 'links open' : 'links'}>
            <NavLink to="/" end>Home</NavLink><NavLink to="/about">About</NavLink><NavLink to="/how-it-works">How it works</NavLink>
            <NavLink to="/plans">Plans</NavLink><NavLink to="/fleet">Fleet</NavLink><NavLink to="/faq">FAQ</NavLink><NavLink to="/contact">Contact</NavLink>
            {user ? <Link to="/app" className="btn btn-gold sm">Dashboard</Link> : <><Link to="/login">Log in</Link><Link to="/signup" className="btn btn-gold sm">Get started</Link></>}
          </nav>
          <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}><span /><span /><span /></button>
        </div>
      </header>}
      <div className={pathname === '/' || app ? '' : 'pad-nav'}><Outlet /></div>
      {!app && !auth && <footer className="footer">
        <div className="wrap foot-grid">
          <div><Logo /><p className="muted">Mobile EV charging for Lagos. Book it, track it, stay charged.</p></div>
          <div><h4>Product</h4><Link to="/how-it-works">How it works</Link><Link to="/plans">Plans</Link><Link to="/fleet">Fleet</Link></div>
          <div><h4>Company</h4><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link></div>
          <div><h4>Legal</h4><Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link></div>
        </div>
        <div className="wrap foot-base"><span>© {new Date().getFullYear()} KleanCharge. All rights reserved.</span><span>Lekki · Ikeja · Lagos, Nigeria · <Link to="/admin/login">Staff login</Link></span></div>
      </footer>}
    </>
  )
}
