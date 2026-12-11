import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { getAnnouncements, useStore, HUBS, SLOTS, PLANS, STAGES, KWH, naira, fmt, startOf, canModify } from '../../context/StoreContext.jsx'
import { Radio, Modal, Row, today, openSlots, NAV, Status, BookingRows, STEPS, REASONS } from './shared.jsx'

export function PortalLayout() {
  const { user, plan, logout } = useStore(); const nav = useNavigate()
  if (!user) return <Navigate to="/login" replace />
  const today = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className="app">
      <aside className="side">
        <div className="side-brand"><Logo /></div>
        <nav>{NAV.map(([to, ic, l]) => <NavLink key={to} to={to} end={to === '/app'}><Icon n={ic} /><span>{l}</span></NavLink>)}</nav>
        <div className="side-foot">
          <Link to="/contact" className="side-help"><Icon n="headset" size={18} /> Talk to support</Link>
          <div className="side-user"><span>{user.name[0]}</span><div><b>{user.name}</b><small>{plan ? plan.name + ' plan' : 'Pay per use'}</small></div></div>
        </div>
      </aside>
      <header className="topbar">
        <div className="tb-logo"><Logo /></div>
        <div className="tb-ctx"><b>{today}</b></div>
        <div className="tb-r"><Link to="/contact" className="ib" aria-label="Support"><Icon n="headset" /></Link><button className="ib" aria-label="Log out" onClick={() => { logout(); nav('/') }}><Icon n="logout" /></button></div>
      </header>
      <main className="pmain"><Outlet /></main>
    </div>
  )
}
