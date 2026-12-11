import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function AdminLayout() {
  const { authed, logout, refunds, settings } = useAdmin(); const nav = useNavigate()
  const [menu, setMenu] = useState(false)
  if (!authed) return <Navigate to="/admin/login" replace />
  const pend = refunds.filter((r) => r.status === 'Pending').length
  const today = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className={'app admin' + (menu ? ' menu-open' : '')} onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
      {menu && <div className="side-shade" onClick={() => setMenu(false)} />}
      <aside className="side" id="admin-side" onClick={(e) => e.target.closest('a') && setMenu(false)}>
        <div className="side-brand"><Logo /><span className="role">Ops</span></div>
        <nav>{NAV.map(([to, ic, l]) => <NavLink key={to} to={to} end={to === '/admin'}><Icon n={ic} /><span>{l}</span>{l === 'Refunds' && pend > 0 && <em className="badge2">{pend}</em>}</NavLink>)}</nav>
        <div className="side-foot"><div className="side-user"><span>{(settings.name || 'A').charAt(0).toUpperCase()}</span><div><b>{settings.name}</b><small>Operations console</small></div></div></div>
      </aside>
      <header className="topbar">
        <button className="ib side-btn" aria-label="Toggle menu" aria-expanded={menu} aria-controls="admin-side" onClick={() => setMenu(!menu)}>☰</button>
        <div className="tb-logo"><Logo /><span className="role">Ops</span></div>
        <div className="tb-ctx"><b>{today}</b> · Lekki &amp; Ikeja hubs</div>
        <div className="tb-r"><NavLink to="/admin/settings" className="ib" aria-label="Settings" title="Settings"><Icon n="settings" /></NavLink><button className="ib" aria-label="Log out" onClick={() => { logout(); nav('/admin/login') }}><Icon n="logout" /></button></div>
      </header>
      <main className="pmain wide"><Outlet /></main>
    </div>
  )
}
