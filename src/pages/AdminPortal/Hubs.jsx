import { useState, useMemo } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Icon, Logo, Ring } from '../../components/ui.jsx'
import { useAdmin } from '../../context/AdminContext.jsx'
import { HUBS, SLOTS, STAGES, naira, fmt } from '../../context/StoreContext.jsx'
import { iso, ACTIVE, slotKey } from '../../data/adminSeed.js'
import { Pill, Toggle, Drawer, Modal2, Field, Toolbar, NAV, Head, Sel, day, Bars, Donut } from './shared.jsx'

export function Hubs() {
  const A = useAdmin(); const today = iso(0)
  return (<><Head t="Hubs & capacity" p="Control where and how much you can serve" />
    <div className="grid3 tight3 two">{A.hubs.map((h) => { const n = A.bookings.filter((b) => b.hub === h.name && b.date === today && b.status !== 'Cancelled').length; const cap = h.capacity * SLOTS.length
      return <div className="card" key={h.id}><div className="dtop"><span className="av"><Icon n="pin" size={18} /></span><div><b>{h.name}</b><small>{A.drivers.filter((d) => d.hub === h.name).length} drivers</small></div><Toggle on={h.active} onChange={(v) => A.setHub(h.id, { active: v })} label={`${h.name} active`} /></div>
        <label className="fl">Sessions per time slot<input className="num" type="number" min="1" max="20" value={h.capacity} onChange={(e) => A.setHub(h.id, { capacity: Math.max(1, +e.target.value) })} /></label>
        <div className="load"><div><small>Today's load</small><b>{n} / {cap}</b></div><div className="bar2"><i style={{ width: Math.min(100, (n / cap) * 100) + '%' }} /></div></div>{!h.active && <p className="err">Hidden from customers: bookings are paused.</p>}</div> })}</div></>)
}
