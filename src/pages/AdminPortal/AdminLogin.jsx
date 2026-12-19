import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function AdminLogin() {
  const { login, authed } = useAdmin(); const nav = useNavigate(); const [err, setErr] = useState('')
  if (authed) return <Navigate to="/admin" replace />
  return (
    <main className="auth dark-auth"><div className="authcard"><div className="brandrow"><Logo /><span className="role">Admin</span></div><h1>Staff sign in</h1><p className="sub">Restricted area for KleanCharge operations.</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.target); login(f.get('email'), f.get('password')) ? nav('/admin') : setErr('Invalid credentials.') }}>
        <label>Work email<input name="email" type="email" defaultValue="admin@kleancharge.com" required /></label>
        <label>Password<input name="password" type="password" defaultValue="admin123" required /></label>
        {err && <p className="err">{err}</p>}<button className="btn btn-green">Sign in</button>
        <p className="note">The owner login is prefilled for the demo. Other administrators sign in with the email and password set for them under Administrators.</p></form></div></main>
  )
}
