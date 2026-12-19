import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'

export const Pill = ({ s }) => <span className={'st st-' + s.toLowerCase().replace(/\s/g, '')}>{s}</span>
export const Toggle = ({ on, onChange, label }) => <button type="button" role="switch" aria-checked={on} aria-label={label} className={'tg' + (on ? ' on' : '')} onClick={() => onChange(!on)}><i /></button>
export const Drawer = ({ title, sub, onClose, children }) => (
  <div className="drawer-bg" onClick={onClose}><aside className="drawer" onClick={(e) => e.stopPropagation()}><header><div><h3>{title}</h3>{sub && <p>{sub}</p>}</div><button className="ib dk" onClick={onClose} aria-label="Close"><Icon n="x" /></button></header><div className="drawer-b">{children}</div></aside></div>
)
export const Modal2 = ({ onClose, children }) => <div className="modal-bg" onClick={onClose}><div className="modal" onClick={(e) => e.stopPropagation()}><button className="x" onClick={onClose} aria-label="Close">×</button>{children}</div></div>
export const Field = ({ l, v }) => <div className="row"><small>{l}</small><b>{v}</b></div>
export const Toolbar = ({ q, setQ, children }) => <div className="toolbar"><label className="search"><Icon n="search" size={16} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></label>{children}</div>
export const NAV = [['/admin', 'grid', 'Dashboard'], ['/admin/bookings', 'calendar', 'Bookings'], ['/admin/sessions', 'clock', 'Sessions'], ['/admin/drivers', 'truck', 'Drivers'], ['/admin/field-operations', 'bell', 'Field operations'], ['/admin/customers', 'users', 'Customers'], ['/admin/vehicles', 'car', 'Vehicles'], ['/admin/subscriptions', 'layers', 'Subscriptions'], ['/admin/payments', 'wallet', 'Payments'], ['/admin/wallets', 'wallet', 'Wallets'], ['/admin/transactions', 'layers', 'Transactions'], ['/admin/notifications', 'megaphone', 'Notifications'], ['/admin/reports', 'grid', 'Reports'], ['/admin/support', 'headset', 'Support'], ['/admin/disputes', 'bell', 'Disputes'], ['/admin/ai', 'bolt', 'AI'], ['/admin/staff', 'users', 'Staff'], ['/admin/roles', 'settings', 'Roles'], ['/admin/administrators', 'users', 'Administrators'], ['/admin/audit', 'layers', 'Audit logs'], ['/admin/monitoring', 'bolt', 'Monitoring'], ['/admin/refunds', 'wallet', 'Refunds'], ['/admin/pricing', 'sliders', 'Pricing'], ['/admin/stations', 'pin', 'Stations'], ['/admin/charging-points', 'bolt', 'Charging points'], ['/admin/announcements', 'megaphone', 'Announcements']]
export const AREA = { '/admin': 'dashboard', '/admin/bookings': 'bookings', '/admin/sessions': 'sessions', '/admin/drivers': 'drivers', '/admin/field-operations': 'field', '/admin/customers': 'customers', '/admin/vehicles': 'vehicles', '/admin/subscriptions': 'subscriptions', '/admin/payments': 'payments', '/admin/wallets': 'wallets', '/admin/transactions': 'transactions', '/admin/notifications': 'notifications', '/admin/reports': 'reports', '/admin/support': 'support', '/admin/disputes': 'disputes', '/admin/ai': 'ai', '/admin/staff': 'staff', '/admin/roles': 'roles', '/admin/administrators': 'admins', '/admin/audit': 'audit', '/admin/monitoring': 'monitoring', '/admin/refunds': 'refunds', '/admin/pricing': 'pricing', '/admin/stations': 'stations', '/admin/charging-points': 'chargers', '/admin/announcements': 'notifications', '/admin/settings': 'settings' }
export const Head = ({ t, p, children }) => <div className="ph"><div><h1>{t}</h1>{p && <p>{p}</p>}</div><div className="ph-r">{children}</div></div>
export const Sel = ({ v, set, opts, all }) => <select className="fsel" value={v} onChange={(e) => set(e.target.value)}>{all && <option value="">{all}</option>}{opts.map((o) => <option key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</option>)}</select>
export const day = (iso_) => new Date(iso_ + 'T00:00').toLocaleDateString('en-NG', { weekday: 'short' })
export function Bars({ data }) {
  const max = Math.max(...data.map((d) => d.v), 1)
  return <svg viewBox="0 0 420 190" className="chart" role="img" aria-label="Bookings per day">{[0, 1, 2, 3].map((i) => <line key={i} x1="28" x2="420" y1={20 + i * 40} y2={20 + i * 40} className="gl" />)}
    {data.map((d, i) => { const h = (d.v / max) * 120, x = 40 + i * 54; return <g key={i}><rect x={x} y={140 - h} width="34" height={h} rx="8" className={d.today ? 'bar today' : 'bar'} /><text x={x + 17} y={134 - h} className="bv">{d.v}</text><text x={x + 17} y="164" className="bl">{d.l}</text></g> })}</svg>
}
export function Donut({ parts }) {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1; let a = 0; const R = 56, C = 2 * Math.PI * R
  return <div className="donut"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r={R} className="ring-bg" />{parts.map((p) => { const len = (p.v / tot) * C, el = <circle key={p.l} cx="70" cy="70" r={R} fill="none" stroke={p.c} strokeWidth="16" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-a} transform="rotate(-90 70 70)" />; a += len; return el })}<text x="70" y="68" textAnchor="middle" className="dn">{tot}</text><text x="70" y="86" textAnchor="middle" className="ds">bookings</text></svg>
    <ul>{parts.map((p) => <li key={p.l}><i style={{ background: p.c }} />{p.l}<b>{p.v}</b></li>)}</ul></div>
}
