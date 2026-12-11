import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo } from '../ui.jsx'
import { useAdmin } from './store.jsx'

export const Pill = ({ s }) => <span className={'st st-' + s.toLowerCase().replace(/\s/g, '')}>{s}</span>
export const Toggle = ({ on, onChange, label }) => <button type="button" role="switch" aria-checked={on} aria-label={label} className={'tg' + (on ? ' on' : '')} onClick={() => onChange(!on)}><i /></button>
export const Drawer = ({ title, sub, onClose, children }) => (
  <div className="drawer-bg" onClick={onClose}><aside className="drawer" onClick={(e) => e.stopPropagation()}><header><div><h3>{title}</h3>{sub && <p>{sub}</p>}</div><button className="ib dk" onClick={onClose} aria-label="Close"><Icon n="x" /></button></header><div className="drawer-b">{children}</div></aside></div>
)
export const Modal2 = ({ onClose, children }) => <div className="modal-bg" onClick={onClose}><div className="modal" onClick={(e) => e.stopPropagation()}><button className="x" onClick={onClose} aria-label="Close">×</button>{children}</div></div>
export const Field = ({ l, v }) => <div className="row"><small>{l}</small><b>{v}</b></div>
export const Toolbar = ({ q, setQ, children }) => <div className="toolbar"><label className="search"><Icon n="search" size={16} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></label>{children}</div>

const NAV = [['/admin', 'grid', 'Overview'], ['/admin/bookings', 'calendar', 'Bookings'], ['/admin/dispatch', 'truck', 'Dispatch'], ['/admin/customers', 'users', 'Customers'], ['/admin/refunds', 'wallet', 'Refunds'], ['/admin/pricing', 'sliders', 'Plans & pricing'], ['/admin/hubs', 'pin', 'Hubs'], ['/admin/announcements', 'megaphone', 'Announcements']]

export function AdminLayout() {
  const { authed, logout, refunds } = useAdmin(); const nav = useNavigate()
  if (!authed) return <Navigate to="/admin/login" replace />
  const pend = refunds.filter((r) => r.status === 'Pending').length
  return (
    <div className="app admin">
      <header className="topbar"><div className="brandrow"><Logo /><span className="role">Admin</span></div><div className="tb-r"><Link to="/" className="ib" aria-label="View site"><Icon n="layers" /></Link><div className="me"><span>A</span><b>Admin</b></div><button className="ib" aria-label="Log out" onClick={() => { logout(); nav('/admin/login') }}><Icon n="logout" /></button></div></header>
      <aside className="side"><nav>{NAV.map(([to, ic, l]) => <NavLink key={to} to={to} end={to === '/admin'}><Icon n={ic} /><span>{l}</span>{l === 'Refunds' && pend > 0 && <em className="badge2">{pend}</em>}</NavLink>)}</nav></aside>
      <main className="pmain wide"><Outlet /></main>
    </div>
  )
}

export function AdminLogin() {
  const { login, authed } = useAdmin(); const nav = useNavigate(); const [err, setErr] = useState('')
  if (authed) return <Navigate to="/admin" replace />
  return (
    <main className="auth dark-auth"><div className="authcard"><div className="brandrow"><Logo /><span className="role">Admin</span></div><h1>Staff sign in</h1><p className="sub">Restricted area for KleanCharge operations.</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.target); login(f.get('email'), f.get('password')) ? nav('/admin') : setErr('Invalid credentials.') }}>
        <label>Work email<input name="email" type="email" defaultValue="admin@kleancharge.com" required /></label>
        <label>Password<input name="password" type="password" defaultValue="admin123" required /></label>
        {err && <p className="err">{err}</p>}<button className="btn btn-green">Sign in</button>
        <p className="note">Demo credentials are prefilled. Replace with real staff authentication and roles before launch.</p></form></div></main>
  )
}
