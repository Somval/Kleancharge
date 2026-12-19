import { useState, useMemo, useEffect, Component } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin, setGuard } from '../../context/AdminContext.jsx'
import { recordError } from '../../data/errorLog.js'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, AREA, Head, Sel, day, Bars, Donut } from './shared.jsx'

class Boundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err) { recordError(err.message, 'Page crashed', err.stack) }
  render() { return this.state.err ? <section className="panel"><h3>Something went wrong on this page</h3><p>The problem has been recorded under Monitoring. You can reload and try again.</p><div className="actions"><button className="btn btn-green sm" onClick={() => window.location.reload()}>Reload</button></div></section> : this.props.children }
}

export function AdminLayout() {
  const { authed, logout, refunds, settings, me, can, canWrite, roles, permSettings } = useAdmin(); const nav = useNavigate(), path = useLocation().pathname
  const [menu, setMenu] = useState(false), [denied, setDenied] = useState(false)
  const key = AREA[Object.keys(AREA).filter((k) => path === k || path.startsWith(k + '/')).sort((a, b) => b.length - a.length)[0]] || 'dashboard', ok = !!me && can(key), write = canWrite(key)
  useEffect(() => { setGuard({ write, actor: me?.name || '' }); return () => setGuard(null) }, [key, write, me?.id, me?.name])
  useEffect(() => { let t; const on = () => { setDenied(true); clearTimeout(t); t = setTimeout(() => setDenied(false), 4000) }; window.addEventListener('kc-denied', on); return () => { window.removeEventListener('kc-denied', on); clearTimeout(t) } }, [])
  if (!authed || !me) return <Navigate to="/admin/login" replace />
  const first = NAV.find(([to]) => can(AREA[to]))
  const pend = refunds.filter((r) => r.status === 'Pending').length
  const today = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className={'app admin' + (menu ? ' menu-open' : '')} onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
      {menu && <div className="side-shade" onClick={() => setMenu(false)} />}
      <aside className="side" id="admin-side" onClick={(e) => e.target.closest('a') && setMenu(false)}>
        <div className="side-brand"><Logo /><span className="role">Ops</span></div>
        <nav>{NAV.filter(([to]) => can(AREA[to]) || !permSettings.hideRestricted).map(([to, ic, l]) => can(AREA[to]) ? <NavLink key={to} to={to} end={to === '/admin'}><Icon n={ic} /><span>{l}</span>{l === 'Refunds' && pend > 0 && <em className="badge2">{pend}</em>}</NavLink> : <span key={to} className="navlock" aria-disabled="true" style={{ opacity: 0.4, display: 'flex', gap: '.6rem', padding: '.6rem 1rem', cursor: 'not-allowed' }}><Icon n={ic} /><span>{l}</span></span>)}</nav>
        <div className="side-foot"><div className="side-user"><span>{(me.name || 'A').charAt(0).toUpperCase()}</span><div><b>{me.name}</b><small>{roles.find((r) => r.id === me.roleId)?.name || 'No role'}</small></div></div></div>
      </aside>
      <header className="topbar">
        <button className="ib side-btn" aria-label="Toggle menu" aria-expanded={menu} aria-controls="admin-side" onClick={() => setMenu(!menu)}>☰</button>
        <div className="tb-logo"><Logo /><span className="role">Ops</span></div>
        <div className="tb-ctx"><b>{today}</b> · Lekki &amp; Ikeja hubs</div>
        <div className="tb-r">{can('settings') && <NavLink to="/admin/settings" className="ib" aria-label="Settings" title="Settings"><Icon n="settings" /></NavLink>}<button className="ib" aria-label="Log out" onClick={() => { logout(); nav('/admin/login') }}><Icon n="logout" /></button></div>
      </header>
      <main className="pmain wide">
        {denied && <p className="err" role="alert">You do not have permission to change this area. Ask a Super Administrator to update your role.</p>}
        {ok ? <>{!write && <p className="note" role="status">You have view-only access to this area.</p>}<Boundary key={path}><Outlet /></Boundary></> : <section className="panel"><h3>No access</h3><p>Your role does not include this area.{first ? '' : ' Your role has no access to any area yet.'}</p>{first && <div className="actions"><Link className="btn btn-green sm" to={first[0]}>Go to {first[1]}</Link></div>}</section>}
      </main>
    </div>
  )
}
