import { useState, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Logo, Icon } from './ui.jsx'
import { useStore } from '../context/StoreContext.jsx'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { user } = useStore()
  const { pathname } = useLocation()
  const [y, setY] = useState(0)
  useEffect(() => { const f = () => setY(window.scrollY); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname])
  // fade sections in as they scroll into view (public pages only)
  useEffect(() => {
    if (/^\/(app|admin)/.test(pathname) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = document.querySelectorAll('.x-head, .x-steps li, .x-who article, .x-fleet li, .x-track > *, .x-plans article, .x-app-in > *, .x-faq > *, .x-cta .wrap, .pl-cards article, .pl-sec, .section .wrap')
    const io = new IntersectionObserver((list) => list.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.opacity = ''
      e.target.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: i * 120, easing: 'ease-out', fill: 'backwards' })
      io.unobserve(e.target)
    }), { rootMargin: '0px 0px -40px' })
    els.forEach((el) => { el.style.opacity = 0; io.observe(el) })
    return () => { io.disconnect(); els.forEach((el) => { el.style.opacity = '' }) }
  }, [pathname])
  const app = /^\/(app|admin)/.test(pathname), auth = ['/login', '/signup'].includes(pathname), solid = y > 40 || pathname !== '/'
  return (
    <>
      {!app && !auth && <header className={'nav' + (solid ? ' solid' : '')}>
        <div className="wrap nav-in">
          <Logo />
          <nav className={open ? 'links open' : 'links'}>
            <NavLink to="/" end>Home</NavLink><NavLink to="/about">About</NavLink><NavLink to="/how-it-works">How it works</NavLink>
            <NavLink to="/plans">Plans</NavLink><NavLink to="/order">Order once</NavLink><NavLink to="/faq">FAQ</NavLink><NavLink to="/contact">Contact</NavLink>
            {user ? <Link to="/app" className="btn btn-gold sm">Dashboard</Link> : <><Link to="/login">Log in</Link><Link to="/signup" className="btn btn-gold sm">Get started</Link></>}
          </nav>
          <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}><span /><span /><span /></button>
        </div>
      </header>}
      <div className={pathname === '/' || app || auth ? '' : 'pad-nav'}><Outlet /></div>
      {!app && !auth && <footer className="footer">
        <div className="wrap foot-grid">
          <div><Logo /><p className="muted">Mobile EV charging for Lagos drivers and fleets. Subscribe, schedule, or call for help.</p></div>
          <div><h4>Product</h4><Link to="/how-it-works">How it works</Link><Link to="/plans">Plans</Link></div>
          <div><h4>Company</h4><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link></div>
          <div><h4>Legal</h4><Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link></div>
        </div>
        <div className="wrap foot-base"><span>© {new Date().getFullYear()} KleanCharge. All rights reserved.</span><span>Lekki · Ikeja · Lagos, Nigeria · <Link to="/admin/login">Staff login</Link></span></div>
      </footer>}
    </>
  )
}
